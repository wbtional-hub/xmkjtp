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
    /// 水量和水质接口
    /// </summary>
    public class WaterVolumeAndQualityAppService : BaseAppService<WaterVolumeAndQuality, WaterVolumeAndQualityListDto, WaterVolumeAndQualityDto, FilterWaterVolumeAndQualityDto, CreateWaterVolumeAndQualityDto, UpdateWaterVolumeAndQualityDto>, IWaterVolumeAndQualityAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public WaterVolumeAndQualityAppService(IWaterVolumeAndQualityRepository repository) : base(repository)
        {

        }


        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<WaterVolumeAndQuality> CreateGetListSelector(FilterWaterVolumeAndQualityDto input)
        {
            return _repository.Select.Include(x => x.Station)
                .WhereIf(!input.StationId.IsNullOrEmpty(), x => x.StationId == long.Parse(input.StationId))
                .WhereIf(!input.TimeLevel.IsNullOrEmpty(), x => x.TimeLevel == input.TimeLevel)
                .WhereIf(!input.IncludeStartTime.HasValue || (input.IncludeStartTime.HasValue && input.IncludeStartTime.Value), x => x.CollectedTime >= input.StartTime.Value)
                .WhereIf(input.IncludeStartTime.HasValue && !input.IncludeStartTime.Value, x => x.CollectedTime > input.StartTime.Value)
                .WhereIf(input.IncludeEndTime.HasValue && input.IncludeEndTime.Value, x => x.CollectedTime <= input.EndTime.Value)
                .WhereIf(!input.IncludeEndTime.HasValue || (input.IncludeEndTime.HasValue && !input.IncludeEndTime.Value), x => x.CollectedTime < input.EndTime.Value);
        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<WaterVolumeAndQuality> CreateGetByIdSelector()
        {
            return _repository.Select.Include(x => x.Station);
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<WaterVolumeAndQuality> selector, FilterWaterVolumeAndQualityDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "stationid asc": selector.OrderBy(x => x.StationId); break;
                case "stationid desc": selector.OrderByDescending(x => x.StationId); break;
                case "collectedtime asc": selector.OrderBy(x => x.CollectedTime).OrderBy(x => x.StationId); break;
                case "collectedtime desc": selector.OrderByDescending(x => x.CollectedTime).OrderBy(x => x.StationId); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }
    }
}
