using Abp.Application.Services;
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
    /// 统计服务
    /// </summary>
    public class StatisticAppService : ApplicationService, IStatisticAppService
    {
        const string DAILY = "Daily";

        IWaterVolumeAndQualityRepository _waterVolumeAndQualityRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public StatisticAppService(IWaterVolumeAndQualityRepository waterVolumeAndQualityRepository)
        {
            _waterVolumeAndQualityRepository = waterVolumeAndQualityRepository;
        }

        /// <summary>
        /// 获取一个厂水量和水质列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<WaterVolumeAndQualityDto> GetWaterVolumeAndQualityList(FilterWaterVolumeAndQualityDto dto)
        {
            if (!dto.IncludeStartTime.HasValue)
            {
                dto.IncludeStartTime = true;
            }
            if (!dto.IncludeEndTime.HasValue)
            {
                dto.IncludeEndTime = true;
            }
            var now = DateTime.Now;
            if (!dto.StartTime.HasValue)
            {
                dto.StartTime = new DateTime(now.Year, now.Month, now.Day).AddDays(-7);
            }
            if (!dto.EndTime.HasValue)
            {
                dto.StartTime = DateTime.Now;
            }
            if (string.IsNullOrWhiteSpace(dto.TimeLevel))
            {
                dto.TimeLevel = "Daily";
            }

            var list = _waterVolumeAndQualityRepository.Select.Include(x => x.Station)
                .Where(x => x.StationId == long.Parse(dto.StationId) && x.TimeLevel == dto.TimeLevel)
                .WhereIf(dto.IncludeStartTime.Value, x => x.CollectedTime >= dto.StartTime.Value)
                .WhereIf(!dto.IncludeStartTime.Value, x => x.CollectedTime > dto.StartTime.Value)
                .WhereIf(dto.IncludeEndTime.Value, x => x.CollectedTime <= dto.EndTime.Value)
                .WhereIf(!dto.IncludeEndTime.Value, x => x.CollectedTime < dto.EndTime.Value)
                .ToList();

            return ObjectMapper.Map<List<WaterVolumeAndQualityDto>>(list);
        }

        /// <summary>
        /// 获取一个厂一天的水量
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public OneDayVolumeDto GetOneDayVolume(FilterOneDayVolumeDto dto)
        {
            OneDayVolumeDto result = new OneDayVolumeDto();

            WaterVolumeAndQuality oneDayEntity = _waterVolumeAndQualityRepository.Select
                .Where(x => x.StationId == long.Parse(dto.StationId) && x.CollectedTime == dto.CollectedTime.Date && x.TimeLevel == DAILY)
                .ToOne();

            WaterVolumeAndQuality previousDayEntity = _waterVolumeAndQualityRepository.Select
                .Where(x => x.StationId == long.Parse(dto.StationId) && x.CollectedTime == dto.CollectedTime.Date.AddDays(-1) && x.TimeLevel == DAILY)
                .ToOne();

            //检查进出水量是否有值，无值为0值
            if (oneDayEntity != null)
            {
                result.OneDayInflowVolume = oneDayEntity.InflowVolume ?? 0;
                result.OneDayOutflowVolume = oneDayEntity.OutflowVolume ?? 0;
            }
            else
            {
                result.OneDayInflowVolume = 0;
                result.OneDayOutflowVolume = 0;
            }
            if (previousDayEntity != null)
            {
                result.PreviousDayInflowVolume = previousDayEntity.InflowVolume ?? 0;
                result.PreviousDayOutflowVolume = previousDayEntity.OutflowVolume ?? 0;
            }
            else
            {
                result.PreviousDayInflowVolume = 0;
                result.PreviousDayOutflowVolume = 0;
            }

            //计算进水差值率
            if (result.OneDayInflowVolume > 0 && result.PreviousDayInflowVolume > 0)
            {
                if (result.OneDayInflowVolume > result.PreviousDayInflowVolume)
                {
                    result.InflowDifferenceRate = Math.Round((result.OneDayInflowVolume.Value - result.PreviousDayInflowVolume.Value) / result.PreviousDayInflowVolume.Value, 4) * 100;
                }
                else if (result.OneDayInflowVolume < result.PreviousDayInflowVolume)
                {
                    result.InflowDifferenceRate = -Math.Round((result.PreviousDayInflowVolume.Value - result.OneDayInflowVolume.Value) / result.PreviousDayInflowVolume.Value, 4) * 100;
                }
                else
                {
                    result.InflowDifferenceRate = 0;
                }
            }
            //计算出水差值率
            if (result.OneDayOutflowVolume > 0 && result.PreviousDayOutflowVolume > 0)
            {
                if (result.OneDayOutflowVolume > result.PreviousDayOutflowVolume)
                {
                    result.OutflowDifferenceRate = Math.Round((result.OneDayOutflowVolume.Value - result.PreviousDayOutflowVolume.Value) / result.PreviousDayOutflowVolume.Value, 4) * 100;
                }
                else if (result.OneDayOutflowVolume < result.PreviousDayOutflowVolume)
                {
                    result.OutflowDifferenceRate = -Math.Round((result.PreviousDayOutflowVolume.Value - result.OneDayOutflowVolume.Value) / result.PreviousDayOutflowVolume.Value, 4) * 100;
                }
                else
                {
                    result.OutflowDifferenceRate = 0;
                }
            }
            return result;
        }

        /// <summary>
        /// 获取所有厂一天的水量
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<WaterVolumeDto> GetOneDayVolumeOfAllStation(FilterOneDayVolumeOfAllStationDto dto)
        {
            var list = _waterVolumeAndQualityRepository.Select.Include(x => x.Station)
                 .Where(x => x.CollectedTime == dto.CollectedTime.Date)
                 .Where(x => x.Station.Code.StartsWith("3502"))
                 .ToList();

            return ObjectMapper.Map<List<WaterVolumeDto>>(list);
        }
    }
}
