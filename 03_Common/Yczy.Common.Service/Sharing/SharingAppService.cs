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

namespace Yczy.Common.Service.Sharing
{
    /// <summary>
    /// 共享接口
    /// </summary>
    public class SharingAppService : ApplicationService, ISharingAppService
    {
        private readonly IStationRepository _stationRepository;

        private readonly IGroupInfoRepository _groupRepository;

        private readonly ISensorRepository _sensorRepository;

        private readonly IRealtimeDataRepository _realtimeDataRepository;

        private readonly IDivisionRepository _divisionRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public SharingAppService(IStationRepository stationRepository, IGroupInfoRepository groupRepository, ISensorRepository sensorRepository, IRealtimeDataRepository realtimeDataRepository, IDivisionRepository divisionRepository, IUserAndStationRepository userAndStationRepository)
        {
            _stationRepository = stationRepository;
            _groupRepository = groupRepository;
            _sensorRepository = sensorRepository;
            _realtimeDataRepository = realtimeDataRepository;
            _divisionRepository = divisionRepository;
        }


        public ListResultDto<RealtimeData> GetRealtimeDataList(FilterRealtimeDataDto dto)
        {
            var selector = CreateGetListSelector(dto);
            string sql = selector.ToSql();
            List<RealtimeData> entities = selector.Count(out long count).OrderBy(x => x.Id).ToList();
            return new ListResultDto<RealtimeData>(entities);
        }

        public PagedResultDto<QueryStationListDto> GetStationList(FilterQueryStationDto dto)
        {
            var selector = CreateGetStationListSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, dto);
                selector.Skip(dto.SkipCount).Take(dto.MaxResultCount);
            }

            List<Station> entities = selector.ToList();
            var items = ObjectMapper.Map<List<QueryStationListDto>>(entities);
            return new PagedResultDto<QueryStationListDto>((int)count, items);
        }

        /// <summary>
        /// 获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<HistoryDataListDto> GetAllHistoryDataList(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetAllList(dto);
        }

        /// <summary>
        /// 获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<HistoryDataListDto> GetHistoryDataList(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetList(dto);
        }

        /// <summary>
        /// 创建获取列表Selector
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        private ISelect<RealtimeData> CreateGetListSelector(FilterRealtimeDataDto input)
        {
            return _realtimeDataRepository.Select
                .WhereIf(input.SensorIdList != null && input.SensorIdList.Any(), x => _sensorRepository.Select.Where(y => x.Id == y.Id && input.SensorIdList.Contains(y.Id)).Any())
                .WhereIf(input.SensorCodeList != null && input.SensorCodeList.Any(), x => input.SensorCodeList.Contains(x.SensorCode))
                .WhereIf(input.GroupIdList != null && input.GroupIdList.Any(), x => _sensorRepository.Select.Where(y => x.Id == y.Id && input.GroupIdList.Contains(y.GroupId)).Any())
                .WhereIf(input.StationIdList != null && input.StationIdList.Any(), x =>
                    _sensorRepository.Select.Where(y => x.Id == y.Id && _groupRepository.Select.Where(z => z.Id == y.GroupId && input.StationIdList.Contains(z.StationId)).Any()).Any()
                );
        }

        private ISelect<Station> CreateGetStationListSelector(FilterQueryStationDto input)
        {
            return _stationRepository.Select
                .Include(x => x.Division)
                .IncludeMany(x => x.GroupList, y =>
                    y.IncludeMany(g => g.SensorList, s => s.Include(p => p.RealtimeData).OrderBy(o => o.SerialNumber))
                    .OrderBy(g => g.SerialNumber)
                )
                .WhereIf(!input.StationCode.IsNullOrWhiteSpace(), x => x.StationCode.Contains(input.StationCode))
                .WhereIf(!input.StationName.IsNullOrWhiteSpace(), x => x.StationName.Contains(input.StationName))
                .WhereIf(!input.DivisionCode.IsNullOrWhiteSpace(), x => _divisionRepository.Select.Where(y => x.DivisionId == y.Id && y.DivisionCode.StartsWith(input.DivisionCode)).Any())
                .Where(x => x.IsDisplay == true);
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="dto"></param>
        /// <returns></returns>
        private void ApplySorting(ISelect<Station> selector, FilterQueryStationDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber).OrderBy(x => x.StationCode);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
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
