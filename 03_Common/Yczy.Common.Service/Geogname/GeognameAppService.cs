using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Abp.Dependency;
using Abp.Extensions;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 地名服务
    /// </summary>
    public class GeognameAppService : ApplicationService, IGeognameAppService
    {
        private readonly IGeognameRepository _geognameRepository;

        private readonly IMultimediaRepository _multimediaRepository;

        private readonly IConstructionRepository _constructionRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="geognameRepository"></param>
        /// <param name="multimediaRepository"></param>
        /// <param name="constructionRepository"></param>
        public GeognameAppService(IGeognameRepository geognameRepository, IMultimediaRepository multimediaRepository, IConstructionRepository constructionRepository)
        {
            _geognameRepository = geognameRepository;
            _multimediaRepository = multimediaRepository;
            _constructionRepository = constructionRepository;
        }

        /// <summary>
        /// 查询明细
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        public GeognameDetailsDto GetById(long id)
        {
            Geogname model = _geognameRepository.Select.IncludeMany(x => x.MultimediaList).IncludeMany(x => x.ConstructionList).Where(x => x.Id.Equals(id)).ToOne();
            return this.ObjectMapper.Map<GeognameDetailsDto>(model);
        }

        /// <summary>
        /// 查询列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<GeognameListDto> GetList(FilterGeognameDto dto)
        {
   
            var list = _geognameRepository.Select
                .WhereIf(!string.IsNullOrWhiteSpace(dto.StandardName), x => x.StandardName.Contains(dto.StandardName))
                .WhereIf(!string.IsNullOrWhiteSpace(dto.DivisionCode), x => x.DivisionCode.StartsWith(dto.DivisionCode))
                .WhereIf(!string.IsNullOrWhiteSpace(dto.CategoryCode), x => x.CategoryCode.StartsWith(dto.CategoryCode))
                .OrderByDescending(string.IsNullOrWhiteSpace(dto.Sorting), x => x.LastModificationTime)
                .OrderByDescending(!string.IsNullOrWhiteSpace(dto.Sorting) && dto.Sorting.Equals("LastModificationTime DESC"), x => x.LastModificationTime)
                .OrderBy(!string.IsNullOrWhiteSpace(dto.Sorting) && dto.Sorting.Equals("LastModificationTime ASC"), x => x.LastModificationTime)
                .Count(out long total)
                .Skip(dto.SkipCount)
                .Take(dto.MaxResultCount)
                .ToList();
            var items = this.ObjectMapper.Map<List<GeognameListDto>>(list);
            return new PagedResultDto<GeognameListDto>((int)total, items);
        }

        /// <summary>
        /// 创建
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool Create(CreateGeognameDto dto)
        {
            ISnowflakeId snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();
            Geogname model = ObjectMapper.Map<Geogname>(dto);
            model.Id = snowflakeId.NewId();
            model.CreatorUserId = this.AbpSession.UserId.Value;
            model.LastModifierUserId = model.CreatorUserId;
            model.CreationTime = DateTime.Now;
            model.LastModificationTime = model.CreationTime;
            model.IsDeleted = false;

            using (var uow = _geognameRepository.Orm.CreateUnitOfWork())
            {
                _geognameRepository.UnitOfWork = uow;
                _multimediaRepository.UnitOfWork = uow;
                _constructionRepository.UnitOfWork = uow;
                //创建geogname
                _geognameRepository.Insert(model);
                //创建multimedia
                if (dto.UpdatedMultimediaList != null)
                {
                    foreach (UpdateMultimediaDto item in dto.UpdatedMultimediaList)
                    {
                        Multimedia m = new Multimedia() { Id = item.Id };
                        _multimediaRepository.Attach(m);
                        m.DataId = model.Id;
                        m.SerialNumber = item.SerialNumber;
                        _multimediaRepository.Update(m);
                    }
                }
                //删除multimedia
                if (dto.RemovedMultimediaList != null)
                {
                    foreach (long removedItem in dto.RemovedMultimediaList)
                    {
                        _multimediaRepository.Delete(removedItem);
                    }
                }

                if (dto.ConstructionCreatedList != null)
                {
                    IList<Construction> constructionList = ObjectMapper.Map<IList<Construction>>(dto.ConstructionCreatedList);
                    foreach (var construction in constructionList)
                    {
                        construction.Id = snowflakeId.NewId();
                        construction.GeognameId = model.Id;
                        _constructionRepository.Insert(construction);
                    }
                }

                uow.Commit();
            }
            return true;
        }

        /// <summary>
        /// 更新
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool Update(UpdateGeognameDto dto)
        {
            Geogname model = ObjectMapper.Map<Geogname>(dto);
            model.LastModifierUserId = this.AbpSession.UserId.Value;
            model.LastModificationTime = DateTime.Now;
            using (var uow = _geognameRepository.Orm.CreateUnitOfWork())
            {
                _geognameRepository.UnitOfWork = uow;
                _multimediaRepository.UnitOfWork = uow;
                _constructionRepository.UnitOfWork = uow;
                //更新geogname
                _geognameRepository.Update(model);
                //更新Multimedia
                if (dto.UpdatedMultimediaList != null)
                {
                    foreach (UpdateMultimediaDto updateItem in dto.UpdatedMultimediaList)
                    {
                        Multimedia m = new Multimedia() { Id = updateItem.Id };
                        _multimediaRepository.Attach(m);
                        m.DataId = model.Id;
                        m.SerialNumber = updateItem.SerialNumber;
                        _multimediaRepository.Update(m);
                    }
                }
                //删除multimedia
                if (dto.RemovedMultimediaList != null)
                {
                    foreach (long removedItem in dto.RemovedMultimediaList)
                    {
                        _multimediaRepository.Delete(removedItem);
                    }
                }
                if (dto.ConstructionCreatedList != null)
                {
                    IList<Construction> constructionList = ObjectMapper.Map<IList<Construction>>(dto.ConstructionCreatedList);
                    foreach (var construction in constructionList)
                    {
                        construction.GeognameId = model.Id;
                        _constructionRepository.Insert(construction);
                    }
                }
                if (dto.ConstructionUpdatedList != null)
                {
                    IList<Construction> constructionList = ObjectMapper.Map<IList<Construction>>(dto.ConstructionUpdatedList);
                    foreach (var construction in constructionList)
                    {
                        _constructionRepository.Update(construction);
                    }
                }
                if (dto.ConstructionRemovedList != null)
                {
                    IList<Construction> constructionList = ObjectMapper.Map<IList<Construction>>(dto.ConstructionRemovedList);
                    foreach (var construction in constructionList)
                    {
                        _constructionRepository.Delete(construction);
                    }
                }

                uow.Commit();
            }
            return true;
        }

        /// <summary>
        /// 删除
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        public bool DeleteById(long id)
        {
            Geogname entity = _geognameRepository.Where(a => a.Id == id).First();
            if (entity == null)
            {
                return true;
            }
            entity.IsDeleted = true;
            return _geognameRepository.Update(entity) > 0;
        }
    }
}
