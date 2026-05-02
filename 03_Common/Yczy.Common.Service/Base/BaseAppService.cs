using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Runtime.Caching;
using Abp.UI;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Reflection.Emit;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using System.Web.Http;
using System.Web.Http.Description;
using Yczy.Common.Repository;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 基础服务抽象类
    /// </summary>
    /// <typeparam name="TEntity"></typeparam>
    /// <typeparam name="TEntityListDto"></typeparam>
    /// <typeparam name="TEntityDetailsDto"></typeparam>
    /// <typeparam name="TGetListInput"></typeparam>
    /// <typeparam name="TCreateInput"></typeparam>
    /// <typeparam name="TUpdateInput"></typeparam>
    public abstract class BaseAppService<TEntity, TEntityListDto, TEntityDetailsDto, TGetListInput, TCreateInput, TUpdateInput> :
        ApplicationService,
        IBaseAppService<TEntity, TEntityListDto, TEntityDetailsDto, TGetListInput, TCreateInput, TUpdateInput>
        where TEntity : class, IEntity<long>
        where TEntityListDto : IEntityDto<long>
        where TEntityDetailsDto : IEntityDto<long>
        where TGetListInput : PagedAndSortedResultRequestDto
        where TUpdateInput : IEntityDto<long>
    {
        /// <summary>
        /// 缓存管理字段
        /// </summary>
        private readonly Lazy<ICacheManager> _cacheManagerLazy = new Lazy<ICacheManager>(() => IocManager.Instance.Resolve<ICacheManager>());

        /// <summary>
        /// 用户仓储字段
        /// </summary>
        private readonly Lazy<IUserRepository> _userRepositoryLazy = new Lazy<IUserRepository>(() => IocManager.Instance.Resolve<IUserRepository>());

        /// <summary>
        /// 缓存管理
        /// </summary>
        public ICacheManager CacheManager
        {
            get { return _cacheManagerLazy.Value; }
        }
        /// <summary>
        /// 用户仓储
        /// </summary>
        private IUserRepository UserRepository
        {
            get { return _userRepositoryLazy.Value; }
        }

        /// <summary>
        /// 仓储
        /// </summary>
        protected readonly IBaseRepository<TEntity, long> _repository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        protected BaseAppService(IBaseRepository<TEntity, long> repository)
        {
            _repository = repository;
        }

        /// <summary>
        /// 新建
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public virtual TEntityDetailsDto Create(TCreateInput input)
        {
            var entity = MapToEntity(input);
            TEntityDetailsDto dto;
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                var newEntity = _repository.Insert(entity);
                dto = MapToEntityDetailsDto(newEntity);
                OnCreate(uow, newEntity, input);
                uow.Commit();
            }
            return dto;
        }

        /// <summary>
        /// 新建时
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="entity"></param>
        /// <param name="input"></param>
        public virtual void OnCreate(IRepositoryUnitOfWork uow, TEntity entity, TCreateInput input)
        {

        }

        /// <summary>
        /// 删除
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        public virtual bool DeleteById(long id)
        {
            if (typeof(IFullAudited).IsAssignableFrom(typeof(TEntity)))
            {
                TEntity entity = _repository.Where(a => a.Id == id).First();
                if (entity == null)
                {
                    return true;
                }
                DateTime deletionTime = DateTime.Now;
                if (entity is IFullAudited fullAudited)
                {
                    fullAudited.IsDeleted = true;
                    fullAudited.DeleterUserId = this.AbpSession.UserId.Value;
                    fullAudited.DeletionTime = deletionTime;
                }
                else if (entity is ISoftDelete softDelete)
                {
                    softDelete.IsDeleted = true;
                }

                using (var uow = _repository.Orm.CreateUnitOfWork())
                {
                    _repository.UnitOfWork = uow;
                    _repository.Update(entity);
                    OnDeleteById(uow, id, deletionTime);
                    uow.Commit();
                }
                return true;
            }
            else
            {
                using (var uow = _repository.Orm.CreateUnitOfWork())
                {
                    _repository.UnitOfWork = uow;
                    _repository.Delete(id);
                    OnDeleteById(uow, id, DateTime.Now);
                    uow.Commit();
                }
                return true;
            }
        }

        /// <summary>
        /// 删除时
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="id"></param>
        /// <param name="deletionTime"></param>
        public virtual void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
        }

        /// <summary>
        /// 获取明细
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        public virtual TEntityDetailsDto GetById(long id)
        {
            var entity = CreateGetByIdSelector().Where(x => x.Id == id).ToOne();
            var dto = MapToEntityDetailsDto(entity);
            AutoSetDetailsDto(dto);
            SetDetailsDto(dto);
            return dto;
        }

        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public virtual PagedResultDto<TEntityListDto> GetList(TGetListInput input)
        {
            var selector = CreateGetListSelector(input);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, input);
                ApplyPaging(selector, input);
            }

            List<TEntity> entities;
            if (typeof(ITree<TEntity>).IsAssignableFrom(typeof(TEntity)))
            {
                entities = selector.ToTreeList();
            }
            else
            {
                entities = selector.ToList();
            }
            var dto = MapToEntityListDto(entities);
            AutoSetListDto(dto);
            SetListDto(dto);
            return new PagedResultDto<TEntityListDto>((int)count, dto);
        }

        /// <summary>
        /// 更新
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public virtual TEntityDetailsDto Update(TUpdateInput input)
        {
            TEntity entity = _repository.Where(a => a.Id.Equals(input.Id)).First();
            if (entity == null)
            {
                throw new UserFriendlyException(404, "记录不存在或者已被删除");
            }
            if (input is IVersion versionInput && entity is IVersion versionEntity)
            {
                if (versionInput.Version != versionEntity.Version)
                {
                    throw new UserFriendlyException(404, "该记录版本过旧，无法更新");
                }
            }
            MapToEntity(input, entity);

            TEntityDetailsDto dto;
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                _repository.Update(entity);
                dto = MapToEntityDetailsDto(entity);
                OnUpdate(uow, entity, input);
                uow.Commit();
            }
            return dto;
        }

        /// <summary>
        /// 更新时
        /// </summary>
        /// <param name="uow"></param>
        /// <param name="entity"></param>
        /// <param name="input"></param>
        public virtual void OnUpdate(IRepositoryUnitOfWork uow, TEntity entity, TUpdateInput input)
        {

        }

        #region 设置Dto

        /// <summary>
        /// 设置实体明细Dto
        /// </summary>
        /// <param name="dto"></param>
        protected virtual void SetDetailsDto(TEntityDetailsDto dto)
        {

        }

        /// <summary>
        /// 设置实体列表Dto
        /// </summary>
        /// <param name="dtos"></param>
        protected virtual void SetListDto(List<TEntityListDto> dtos)
        {

        }

        /// <summary>
        /// 自动设置实体明细Dto
        /// </summary>
        /// <param name="dto"></param>
        protected void AutoSetDetailsDto(TEntityDetailsDto dto)
        {
            if (dto == null)
            {
                return;
            }
            if (dto is IFullAuditedRealName deleter)
            {
                if (deleter.CreatorUserId.HasValue)
                {
                    deleter.CreatorRealName = GetRealName(deleter.CreatorUserId.Value);
                }
                if (deleter.LastModifierUserId.HasValue)
                {
                    deleter.LastModifierRealName = GetRealName(deleter.LastModifierUserId.Value);
                }
                if (deleter.DeleterUserId.HasValue)
                {
                    deleter.DeleterRealName = GetRealName(deleter.DeleterUserId.Value);
                }
            }
            else if (dto is IAuditedRealName lastModifier)
            {
                if (lastModifier.CreatorUserId.HasValue)
                {
                    lastModifier.CreatorRealName = GetRealName(lastModifier.CreatorUserId.Value);
                }
                if (lastModifier.LastModifierUserId.HasValue)
                {
                    lastModifier.LastModifierRealName = GetRealName(lastModifier.LastModifierUserId.Value);
                }
            }
            else if (dto is ICreationAuditedRealName creator)
            {
                if (creator.CreatorUserId.HasValue)
                {
                    creator.CreatorRealName = GetRealName(creator.CreatorUserId.Value);
                }
            }
        }

        /// <summary>
        /// 自动设置实体列表Dto
        /// </summary>
        /// <param name="dtos">实体列表</param>
        protected void AutoSetListDto(List<TEntityListDto> dtos)
        {
            if (typeof(IFullAuditedRealName).IsAssignableFrom(typeof(TEntityListDto)))
            {
                dtos.ForEach(dto =>
                {
                    IFullAuditedRealName deleter = dto as IFullAuditedRealName;
                    if (deleter.CreatorUserId.HasValue)
                    {
                        deleter.CreatorRealName = GetRealName(deleter.CreatorUserId.Value);
                    }
                    if (deleter.LastModifierUserId.HasValue)
                    {
                        deleter.LastModifierRealName = GetRealName(deleter.LastModifierUserId.Value);
                    }
                    if (deleter.DeleterUserId.HasValue)
                    {
                        deleter.DeleterRealName = GetRealName(deleter.DeleterUserId.Value);
                    }
                });
            }
            else if (typeof(IAuditedRealName).IsAssignableFrom(typeof(TEntityListDto)))
            {
                dtos.ForEach(dto =>
                {
                    IAuditedRealName lastModifier = dto as IAuditedRealName;
                    if (lastModifier.CreatorUserId.HasValue)
                    {
                        lastModifier.CreatorRealName = GetRealName(lastModifier.CreatorUserId.Value);
                    }
                    if (lastModifier.LastModifierUserId.HasValue)
                    {
                        lastModifier.LastModifierRealName = GetRealName(lastModifier.LastModifierUserId.Value);
                    }
                });
            }
            else if (typeof(ICreationAuditedRealName).IsAssignableFrom(typeof(TEntityListDto)))
            {
                dtos.ForEach(dto =>
                {
                    ICreationAuditedRealName creator = dto as ICreationAuditedRealName;
                    if (creator.CreatorUserId.HasValue)
                    {
                        creator.CreatorRealName = GetRealName(creator.CreatorUserId.Value);
                    }
                });
            }
        }

        /// <summary>
        /// 获取用户真实姓名
        /// </summary>
        /// <param name="userId">用户id</param>
        /// <returns></returns>
        protected string GetRealName(long userId)
        {
            return CacheManager.GetCache<long, string>("User").Get(userId,
                () =>
                UserRepository.Select.Where(x => x.Id == userId).ToOne(x => x.RealName)
            );
        }

        #endregion

        #region 实体映射、过滤、排序

        /// <summary>
        /// 创建输入映射到实体
        /// </summary>
        /// <param name="createInput"></param>
        /// <returns></returns>
        protected virtual TEntity MapToEntity(TCreateInput createInput)
        {
            return this.ObjectMapper.Map<TEntity>(createInput);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="updateInput"></param>
        /// <param name="entity"></param>
        protected virtual void MapToEntity(TUpdateInput updateInput, TEntity entity)
        {
            ObjectMapper.Map(updateInput, entity);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="entity"></param>
        /// <returns></returns>
        protected virtual TEntityDetailsDto MapToEntityDetailsDto(TEntity entity)
        {
            return this.ObjectMapper.Map<TEntityDetailsDto>(entity);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <param name="entities"></param>
        /// <returns></returns>
        protected virtual List<TEntityListDto> MapToEntityListDto(List<TEntity> entities)
        {
            return this.ObjectMapper.Map<List<TEntityListDto>>(entities);
        }

        /// <summary>
        /// 创建获取列表Selector
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected virtual ISelect<TEntity> CreateGetListSelector(TGetListInput input)
        {
            return _repository.Select;
        }

        /// <summary>
        /// 创建获取明细Selector
        /// </summary>
        /// <returns></returns>
        protected virtual ISelect<TEntity> CreateGetByIdSelector()
        {
            return _repository.Select;
        }

        /// <summary>
        /// 使用分页
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected virtual void ApplyPaging(ISelect<TEntity> selector, TGetListInput input)
        {
            //Try to use paging if available
            var pagedInput = input as IPagedResultRequest;
            if (pagedInput != null)
            {
                selector.Skip(pagedInput.SkipCount).Take(pagedInput.MaxResultCount);
                return;
            }

            //Try to limit query result if available
            var limitedInput = input as ILimitedResultRequest;
            if (limitedInput != null)
            {
                selector.Take(limitedInput.MaxResultCount);
                return;
            }

            //No paging
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected virtual void ApplySorting(ISelect<TEntity> selector, TGetListInput input)
        {
            //Try to sort query if available
            var sortInput = input as ISortedResultRequest;
            if (sortInput != null && !sortInput.Sorting.IsNullOrWhiteSpace())
            {
                sortInput.Sorting = CheckSorting(sortInput.Sorting);
                if (!sortInput.Sorting.IsNullOrWhiteSpace())
                {
                    selector.OrderBy(sortInput.Sorting);
                    return;
                }
            }

            //IQueryable.Task requires sorting, so we should sort if Take will be used.
            if (input is ILimitedResultRequest)
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }

            //No sorting
        }

        /// <summary>
        /// 检查排序值
        /// </summary>
        /// <param name="sorting"></param>
        /// <returns></returns>
        protected virtual string CheckSorting(string sorting)
        {
            return sorting;
        }

        #endregion

        /// <summary>
        /// 获取客户端IP
        /// </summary>
        /// <returns>IP地址</returns>
        public string GetClientIpAddress()
        {
            HttpContext httpContext = HttpContext.Current;
            if (httpContext == null || httpContext.Request.ServerVariables == null)
            {
                return null;
            }

            var clientIp = httpContext.Request.ServerVariables["HTTP_X_FORWARDED_FOR"] ??
                           httpContext.Request.ServerVariables["REMOTE_ADDR"];

            try
            {
                foreach (var hostAddress in Dns.GetHostAddresses(clientIp))
                {
                    if (hostAddress.AddressFamily == AddressFamily.InterNetwork)
                    {
                        return hostAddress.ToString();
                    }
                }

                foreach (var hostAddress in Dns.GetHostAddresses(Dns.GetHostName()))
                {
                    if (hostAddress.AddressFamily == AddressFamily.InterNetwork)
                    {
                        return hostAddress.ToString();
                    }
                }
            }
            catch
            {
                clientIp = null;
            }
            return clientIp;
        }
    }
}
