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
    /// 监测点服务
    /// </summary>
    public class BasicMonitoringPointAppService : BaseAppService<BasicMonitoringPoint, BasicMonitoringPointListDto, BasicMonitoringPointDto, FilterBasicMonitoringPointDto, CreateBasicMonitoringPointDto, UpdateBasicMonitoringPointDto>, IBasicMonitoringPointAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public BasicMonitoringPointAppService(IBasicMonitoringPointRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<BasicMonitoringPoint> CreateGetListSelector(FilterBasicMonitoringPointDto input)
        {
            return _repository.Select
               .Include(x => x.Station)
               .WhereIf(input.StationId.HasValue, x => x.StationId.Equals(input.StationId))
               .WhereIf(input.IsEnabled.HasValue, x => x.IsEnabled.Equals(input.IsEnabled))
               .WhereIf(!input.TypeName.IsNullOrWhiteSpace(), x => x.TypeName.Equals(input.TypeName))
               .WhereIf(!input.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Key) || x.Code.Contains(input.Key));
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<BasicMonitoringPoint> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Station)
               .Include(x => x.Station);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<BasicMonitoringPoint> selector, FilterBasicMonitoringPointDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.Station.Code).OrderByDescending(x => x.SerialNumber);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "name asc": selector.OrderBy(x => x.Name); break;
                case "name desc": selector.OrderByDescending(x => x.Name); break;
                case "code asc": selector.OrderBy(x => x.Code); break;
                case "code desc": selector.OrderByDescending(x => x.Code); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderBy(x => x.Station.Code).OrderByDescending(x => x.SerialNumber); break;
            }
        }
    }
}
