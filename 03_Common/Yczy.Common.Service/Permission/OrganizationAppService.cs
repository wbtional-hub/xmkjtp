using Abp.Dependency;
using Abp.Extensions;
using FreeSql;
using System;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 组织服务
    /// </summary>
    public class OrganizationAppService : BaseAppService<Organization, OrganizationListDto, OrganizationDto, FilterOrganizationDto, CreateOrganizationDto, UpdateOrganizationDto>, IOrganizationAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public OrganizationAppService(IOrganizationRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<Organization> CreateGetListSelector(FilterOrganizationDto input)
        {
            return _repository.Select
                .WhereIf(input.ExcludedId.HasValue, x => x.Id != input.ExcludedId.Value)
                .WhereIf(!input.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Name))
                .WhereIf(!input.TypeValue.IsNullOrWhiteSpace(), x => x.TypeValue.Contains(input.TypeValue))
                .WhereIf(input.LevelValue.HasValue, x => x.LevelValue == input.LevelValue.Value)
                .WhereIf(!input.Feature.IsNullOrWhiteSpace(), x => x.Feature.Contains(input.Feature));
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<Organization> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Parent);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<Organization> selector, FilterOrganizationDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "creationtime asc": selector.OrderBy(x => x.CreationTime); break;
                case "creationtime desc": selector.OrderByDescending(x => x.CreationTime); break;
                case "lastmodificationtime asc": selector.OrderBy(x => x.LastModificationTime).OrderBy(x => x.CreationTime); break;
                case "lastmodificationtime desc": selector.OrderByDescending(x => x.LastModificationTime).OrderByDescending(x => x.CreationTime); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 正在删除
        /// </summary>
        /// <param name="uow">工作单元</param>
        /// <param name="id">主键Id</param>
        /// <param name="deletionTime">删除时间</param>
        public override void OnDeleteById(IRepositoryUnitOfWork uow, long id, DateTime deletionTime)
        {
            IUserRepository _otherRepository = IocManager.Instance.Resolve<IUserRepository>();
            _otherRepository.UnitOfWork = uow;
            _otherRepository.UpdateDiy
                .Set(a => a.IsDeleted, true)
                .Set(a => a.DeleterUserId, this.AbpSession.UserId.Value)
                .Set(a => a.DeletionTime, deletionTime)
                .Where(a => a.OrganizationId == id).ExecuteAffrows();
        }
    }
}
