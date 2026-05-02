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
    /// 站点服务
    /// </summary>
    public class StationAppService : BaseAppService<Station, StationListDto, StationDetailDto, FilterStationDto, CreateStationDto, UpdateStationDto>, IStationAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public StationAppService(IStationRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建获取明细Selector
        /// </summary>
        /// <returns></returns>
        protected override ISelect<Station> CreateGetByIdSelector()
        {
            return _repository.Select
                .Include(x => x.Division)
                .IncludeMany(x => x.GroupList, y => y.IncludeMany(m => m.SensorList, n => n.OrderBy(o => o.SerialNumber)).OrderBy(z => z.SerialNumber));
        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<Station> CreateGetListSelector(FilterStationDto input)
        {
            return _repository.Select
                .Include(x => x.Division)
                .IncludeMany(x => x.GroupList, y => y.IncludeMany(m => m.SensorList, n => n.Include(p => p.RealtimeData).OrderBy(o => o.SerialNumber)).OrderBy(z => z.SerialNumber))
                .WhereIf(!input.Key.IsNullOrWhiteSpace(), x => x.StationName.Contains(input.Key) || x.StationCode.Contains(input.Key))
                .WhereIf(!input.StationCode.IsNullOrWhiteSpace(), x => x.StationCode.Contains(input.StationCode))
                .WhereIf(!input.StationName.IsNullOrWhiteSpace(), x => x.StationName.Contains(input.StationName))
                .WhereIf(input.IsDisplay.HasValue, x => x.IsDisplay == input.IsDisplay)
                .WhereIf(!input.DivisionCode.IsNullOrWhiteSpace(), x => x.Division.DivisionCode.Contains(input.DivisionCode));
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<Station> selector, FilterStationDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber).OrderBy(x => x.StationCode);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "stationcode asc": selector.OrderBy(x => x.StationCode); break;
                case "stationcode desc": selector.OrderByDescending(x => x.StationCode); break;
                case "serialnumber asc": selector.OrderBy(x => x.SerialNumber); break;
                case "serialnumber desc": selector.OrderByDescending(x => x.SerialNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }
    }
}
