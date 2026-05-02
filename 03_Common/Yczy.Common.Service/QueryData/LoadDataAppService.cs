using Abp.Application.Services;
using Abp.Application.Services.Dto;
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
    /// 加载数据服务
    /// </summary>
    public class LoadDataAppService : ApplicationService, ILoadDataAppService
    {
        const string PARAMETER_DATA = "ParameterData:";

        const double OFFLINE_MINUTES = 60d;

        private readonly List<string> _pipeNetworkCodeList = new List<string>() { "301201", "301202", "302201", "302202", "303201", "304207", "305201" };

        private readonly List<string> _typeNameList = new List<string>() { "压力点", "大用户", "水质点" };

        private readonly IBasicStationRepository _stationRepository;

        private readonly IBasicMonitoringPointRepository _monitoringPointRepository;

        private readonly IAlarmNoticeRepository _alarmNoticeRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="stationRepository"></param>
        /// <param name="monitoringPointRepository"></param>
        /// <param name="alarmNoticeRepository"></param>
        public LoadDataAppService(IBasicStationRepository stationRepository, IBasicMonitoringPointRepository monitoringPointRepository, IAlarmNoticeRepository alarmNoticeRepository)
        {
            _stationRepository = stationRepository;
            _monitoringPointRepository = monitoringPointRepository;
            _alarmNoticeRepository = alarmNoticeRepository;
        }

        /// <summary>
        /// 获取实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<QueryBasicStationListDto> Load(FilterBasicStationDto dto)
        {
            var selector = CreateGetListSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, dto);
            }
            string sql = selector.ToSql();
            List<BasicStation> entities = selector.ToList();
            List<QueryBasicStationListDto> dtoList = ObjectMapper.Map<List<QueryBasicStationListDto>>(entities);
            return new ListResultDto<QueryBasicStationListDto>(dtoList);
        }

        /// <summary>
        /// 刷新实时数据
        /// </summary>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        public List<HistoryData> Refresh(string[] parameterIdList)
        {
            if (parameterIdList == null || !parameterIdList.Any())
            {
                return new List<HistoryData>();
            }
            parameterIdList = parameterIdList.Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().ToArray();
            string[] keys = new string[parameterIdList.Length];
            for (int i = 0; i < parameterIdList.Length; i++)
            {
                keys[i] = $"{PARAMETER_DATA}{parameterIdList[i]}";
            }
            var result = RedisHelper.MGet<HistoryData>(keys);
            return result.Where(x => x != null).ToList();
        }

        /// <summary>
        /// 获取离线数量统计
        /// </summary>
        /// <returns></returns>
        public OfflineStationCountDto GetOfflineCount()
        {
            OfflineStationCountDto result = new OfflineStationCountDto();
            var offlineTime = DateTime.Now.AddMinutes(-OFFLINE_MINUTES);
            result.StationCount = GetOfflineStationCount(offlineTime);
            result.MonitoringPointCount = GetMonitoringPointCount(offlineTime);
            result.UnconfirmedCount = GetAlarmNoticeUnconfirmedCount();
            return result;
        }

        /// <summary>
        /// 获取站点未确认报警通知数
        /// </summary>
        /// <param name="stationId"></param>
        /// <returns></returns>
        public long GetUnconfirmedCount(long stationId)
        {
            return GetAlarmNoticeUnconfirmedCount(stationId);
        }

        /// <summary>
        /// 获取离线站点
        /// </summary>
        /// <returns></returns>
        public List<OfflineStationMainDto> GetOfflineStation()
        {
            List<OfflineStationMainDto> result = new List<OfflineStationMainDto>();
            var stationList = _stationRepository.Select
               .Where(x => x.LevelValue == 4 && x.IsEnabled == true && x.IsTop == true && !_pipeNetworkCodeList.Contains(x.Code)).ToList();

            if (!stationList.Any())
            {
                return result;
            }
            var rawWaterPumpStation = stationList.Where(x => x.Code.StartsWith("1")).ToList();
            var waterPlant = stationList.Where(x => x.Code.StartsWith("2")).ToList();
            var secondarySupplyPumpStation = stationList.Where(x => x.Code.StartsWith("3")).ToList();
            var offlineTime = DateTime.Now.AddMinutes(-OFFLINE_MINUTES);
            result.Add(new OfflineStationMainDto() { Title = "离线原水站点", Child = GetOfflineStationDetail(rawWaterPumpStation, offlineTime) });
            result.Add(new OfflineStationMainDto() { Title = "离线制水厂站", Child = GetOfflineStationDetail(waterPlant, offlineTime) });
            result.Add(new OfflineStationMainDto() { Title = "离线售水站点", Child = GetOfflineStationDetail(secondarySupplyPumpStation, offlineTime) });
            return result;
        }


        /// <summary>
        /// 获取离线监测点
        /// </summary>
        /// <returns></returns>
        public List<OfflineStationMainDto> GetOfflineMonitoringPoint()
        {
            List<OfflineStationMainDto> result = new List<OfflineStationMainDto>();
            var monitoringPointList = _monitoringPointRepository.Where(x => x.IsEnabled == true && x.IsTop == true && _typeNameList.Contains(x.TypeName)).ToList();
            if (!monitoringPointList.Any())
            {
                return result;
            }

            var firstList = monitoringPointList.Where(x => x.TypeName.Equals("压力点")).ToList();
            var secondList = monitoringPointList.Where(x => x.TypeName.Equals("水质点")).ToList();
            var thirdList = monitoringPointList.Where(x => x.TypeName.Equals("大用户")).ToList();
            var offlineTime = DateTime.Now.AddMinutes(-OFFLINE_MINUTES);
            result.Add(new OfflineStationMainDto() { Title = "离线压力点", Child = GetOfflineMonitoringPointDetail(firstList, offlineTime) });
            result.Add(new OfflineStationMainDto() { Title = "离线水质监测点", Child = GetOfflineMonitoringPointDetail(secondList, offlineTime) });
            result.Add(new OfflineStationMainDto() { Title = "离线流量监测点", Child = GetOfflineMonitoringPointDetail(thirdList, offlineTime) });
            return result;
        }

        private List<OfflineStationDetailDto> GetOfflineMonitoringPointDetail(List<BasicMonitoringPoint> monitoringPointList, DateTime offlineTime)
        {
            DateTime?[] collectedTimeList = RedisHelper.MGet<DateTime?>(monitoringPointList.Select(x => $"StructureData:{x.Id}").ToArray());
            List<OfflineStationDetailDto> result = new List<OfflineStationDetailDto>();
            for (int i = 0; i < monitoringPointList.Count(); i++)
            {
                if (!collectedTimeList[i].HasValue || collectedTimeList[i].Value < offlineTime)
                {
                    result.Add(new OfflineStationDetailDto() { Name = monitoringPointList[i].Name, UpdateTime = collectedTimeList[i], SerialNumber = 1, Code = monitoringPointList[i].Code });
                }
            }
            return result.OrderByDescending(x => x.UpdateTime).OrderBy(x => x.Code).ToList();
        }

        private List<OfflineStationDetailDto> GetOfflineStationDetail(List<BasicStation> stationList, DateTime offlineTime)
        {
            DateTime?[] collectedTimeList = RedisHelper.MGet<DateTime?>(stationList.Select(x => $"StationData:{x.Id}").ToArray());
            List<OfflineStationDetailDto> result = new List<OfflineStationDetailDto>();
            for (int i = 0; i < stationList.Count(); i++)
            {
                if (!collectedTimeList[i].HasValue || collectedTimeList[i].Value < offlineTime)
                {
                    result.Add(new OfflineStationDetailDto() { Name = stationList[i].Name, UpdateTime = collectedTimeList[i], SerialNumber = stationList[i].SerialNumber, Code = stationList[i].Code });
                }
            }
            return result.OrderByDescending(x => x.UpdateTime).OrderBy(x => x.Code).ToList();
        }


        /// <summary>
        /// 获取离线站点统计
        /// </summary>
        /// <returns></returns>
        private int GetOfflineStationCount(DateTime offlineTime)
        {
            var stationList = _stationRepository.Select
               .Where(x => x.LevelValue == 4 && x.IsEnabled == true && x.IsTop == true && !_pipeNetworkCodeList.Contains(x.Code)).ToList();
            List<string> keys = new List<string>();
            stationList.ForEach(x =>
            {
                keys.Add($"StationData:{x.Id}");
            });
            DateTime?[] collectedTimeList = RedisHelper.MGet<DateTime?>(keys.ToArray());
            return collectedTimeList.Where(x => !x.HasValue || x.Value < offlineTime).Count();
        }

        /// <summary>
        /// 获取离线监测点统计
        /// </summary>
        /// <returns></returns>
        private int GetMonitoringPointCount(DateTime offlineTime)
        {
            var monitoringPointList = _monitoringPointRepository
                .Where(x => x.IsEnabled == true && x.IsTop == true && _typeNameList.Contains(x.TypeName))
                .ToList();
            List<string> keys = new List<string>();
            monitoringPointList.ForEach(x =>
            {
                keys.Add($"StructureData:{x.Id}");
            });
            DateTime?[] collectedTimeList = RedisHelper.MGet<DateTime?>(keys.ToArray());
            return collectedTimeList.Where(x => !x.HasValue || x.Value < offlineTime).Count();
        }

        /// <summary>
        /// 获取未确认报警数量
        /// </summary>
        /// <returns></returns>
        private long GetAlarmNoticeUnconfirmedCount()
        {
            return _alarmNoticeRepository.Select.Where(x => !x.IsConfirmed).Count();
        }

        /// <summary>
        /// 获取站点未确认报警数量
        /// </summary>
        /// <returns></returns>
        private long GetAlarmNoticeUnconfirmedCount(long stationId)
        {
            return _alarmNoticeRepository.Select.Where(x => !x.IsConfirmed && x.StationId == stationId).Count();
        }

        #region 私有方法

        private ISelect<BasicStation> CreateGetListSelector(FilterBasicStationDto dto)
        {
            return _stationRepository.Select
                .IncludeMany(x => x.ParameterList,
                    then => then.Include(p => p.ParameterType)
                        .Include(p => p.MonitoringPoint)
                        .Where(p => p.IsEnabled == true && p.IsTop == true)
                        .WhereIf(!dto.StructureTypeId.IsNullOrWhiteSpace(), p => p.StructureTypeId == long.Parse(dto.StructureTypeId))
                        .WhereIf(!dto.StructureNo.IsNullOrWhiteSpace(), p => p.StructureNo == dto.StructureNo)
                        .WhereIf(!dto.TypeName.IsNullOrWhiteSpace(), p => p.MonitoringPoint.TypeName == dto.TypeName)
                        .OrderBy(p => p.SerialNumber)
                        .OrderBy(p => p.StandardCode)
                )
                .Where(x => x.LevelValue == 4 && x.IsEnabled == true && x.IsTop == true)
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Key) || x.Code.Contains(dto.Key) || x.Pinyin.Contains(dto.Key))
                .WhereIf(!dto.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Name))
                .WhereIf(!dto.Code.IsNullOrWhiteSpace(), x => x.Code.Contains(dto.Code))
                .WhereIf(!dto.Pinyin.IsNullOrWhiteSpace(), x => x.Pinyin.Contains(dto.Pinyin))
                .WhereIf(dto.ParentId.HasValue, x => x.ParentId.Equals(dto.ParentId))
                .WhereIf(dto.LevelValue.HasValue, x => x.LevelValue.Equals(dto.LevelValue))
                .WhereIf(!dto.TypeName.IsNullOrWhiteSpace(), x => _pipeNetworkCodeList.Contains(x.Code))
                .WhereIf(!dto.StationCode.IsNullOrWhiteSpace() && dto.StationCode != "10X1", x => x.Code.StartsWith(dto.StationCode))
                .WhereIf(!dto.StationCode.IsNullOrWhiteSpace() && dto.StationCode == "10X1", x => x.Code.StartsWith("1011") || x.Code.StartsWith("1021") || x.Code.StartsWith("1031") || x.Code.StartsWith("1041") || x.Code.StartsWith("1051"));
        }

        private void ApplySorting(ISelect<BasicStation> selector, FilterBasicStationDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "code asc": selector.OrderBy(x => x.Code); break;
                case "code desc": selector.OrderByDescending(x => x.Code); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        #endregion
    }
}
