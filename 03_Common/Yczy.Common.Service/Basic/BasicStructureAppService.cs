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
    /// 构筑物管理
    /// </summary>
    public class BasicStructureAppService : BaseAppService<BasicStructure, BasicStructureListDto, BasicStructureDto, FilterBasicStructureDto, CreateBasicStructureDto, UpdateBasicStructureDto>, IBasicStructureAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public BasicStructureAppService(IBasicStructureRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<BasicStructure> CreateGetListSelector(FilterBasicStructureDto input)
        {
            return _repository.Select.Include(x=>x.ItSupplier)
               .WhereIf(input.StationId.HasValue, x => x.StationId == input.StationId)
               .WhereIf(input.ItSupplierId.HasValue, x => x.ItSupplierId.Equals(input.ItSupplierId))
               .WhereIf(input.StructureTypeId.HasValue, x => x.StructureTypeId.Equals(input.StructureTypeId))
               .WhereIf(!input.StructureNo.IsNullOrWhiteSpace(), x => x.StructureNo.Contains(input.StructureNo))
               .WhereIf(!input.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Name));
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<BasicStructure> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.ItSupplier);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<BasicStructure> selector, FilterBasicStructureDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.StationId).OrderBy(x => x.SerialNumber);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "name asc": selector.OrderBy(x => x.Name); break;
                case "name desc": selector.OrderByDescending(x => x.Name); break;
                case "stationid asc": selector.OrderBy(x => x.StationId); break;
                case "stationid desc": selector.OrderByDescending(x => x.StationId); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderBy(x => x.StationId).OrderBy(x => x.SerialNumber); break;
            }
        }
    }
}
