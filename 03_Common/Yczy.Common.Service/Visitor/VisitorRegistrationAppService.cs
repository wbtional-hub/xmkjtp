using Abp.Extensions;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 访客登记
    /// </summary>
    public class VisitorRegistrationAppService : BaseAppService<VisitorRegistration, VisitorRegistrationListDto, VisitorRegistrationDto, FilterVisitorRegistrationDto, CreateVisitorRegistrationDto, UpdateVisitorRegistrationDto>, IVisitorRegistrationAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public VisitorRegistrationAppService(IVisitorRegistrationRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<VisitorRegistration> CreateGetListSelector(FilterVisitorRegistrationDto input)
        {
            return _repository.Select
               .WhereIf(input.StartTime.HasValue, x => x.CreationTime >= input.StartTime)
               .WhereIf(input.EndTime.HasValue, x => x.CreationTime <= input.EndTime)
               .WhereIf(!input.UnitName.IsNullOrWhiteSpace(), x => x.UnitName.Contains(input.UnitName))
               .WhereIf(!input.PersonnelName.IsNullOrWhiteSpace(), x => x.PersonnelName.Contains(input.PersonnelName))
               .WhereIf(!input.Reason.IsNullOrWhiteSpace(), x => x.Reason.Contains(input.Reason))
               .WhereIf(!input.Telephone.IsNullOrWhiteSpace(), x => x.Telephone.Contains(input.Telephone));
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<VisitorRegistration> selector, FilterVisitorRegistrationDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.CreationTime);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "unitname asc": selector.OrderBy(x => x.UnitName); break;
                case "unitname desc": selector.OrderByDescending(x => x.UnitName); break;
                case "creationtime asc": selector.OrderBy(x => x.CreationTime); break;
                case "creationtime desc": selector.OrderByDescending(x => x.CreationTime); break;
                default: selector.OrderBy(x => x.CreationTime); break;
            }
        }

        public override void OnCreate(IRepositoryUnitOfWork uow, VisitorRegistration entity, CreateVisitorRegistrationDto input)
        {

            entity.CreationTime = DateTime.Now;
        }



        public override VisitorRegistrationDto Create(CreateVisitorRegistrationDto input)
        {
            var entity = MapToEntity(input);
            entity.CreationTime = DateTime.Now;
            VisitorRegistrationDto dto;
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

    }
}
