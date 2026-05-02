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
    /// 报警服务
    /// </summary>
    public class AlarmAppService : ApplicationService, IAlarmAppService
    {
        private readonly IAlarmRepository _repository;

        private readonly IRealtimeDataRepository _realtimeDataRepository;

        private readonly IDivisionRepository _divisionRepository;

        private readonly IUserAndStationRepository _userAndStationRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public AlarmAppService(IAlarmRepository repository, IRealtimeDataRepository realtimeDataRepository, IDivisionRepository divisionRepository, IUserAndStationRepository userAndStationRepository)
        {
            _repository = repository;
            _realtimeDataRepository = realtimeDataRepository;
            _divisionRepository = divisionRepository;
            _userAndStationRepository = userAndStationRepository;
        }

        #region 获取实时报警数据

        /// <summary>
        /// 获取站点数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<RealtimeAlarmListDto> GetRealtimeList(FilterQueryStationDto dto)
        {
            var selector = CreateGetStationListSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, dto);
                selector.Skip(dto.SkipCount).Take(dto.MaxResultCount);
            }

            List<RealtimeAlarmListDto> items = selector.ToList((a, b, c, d) => new RealtimeAlarmListDto
            {
                Id = a.Id,
                StationId = d.Id,
                StationName = d.StationName,
                GroupId = c.Id,
                GroupName = c.GroupName,
                SensorCode = a.SensorCode,
                SensorName = b.SensorName,
                Value = a.Value,
                Time = a.Time,
                AlarmType = a.AlarmType,
                AlarmLevel = a.AlarmLevel,
                AlarmReason = a.AlarmReason,
                ReferenceValue = a.ReferenceValue,
                Unit = b.Unit
            });
            return new PagedResultDto<RealtimeAlarmListDto>((int)count, items);
        }

        private ISelect<RealtimeData, Sensor, GroupInfo, Station> CreateGetStationListSelector(FilterQueryStationDto input)
        {
            return _realtimeDataRepository.Orm.Select<RealtimeData, Sensor, GroupInfo, Station>()
                .LeftJoin((a, b, c, d) => a.Id == b.Id)
                .LeftJoin((a, b, c, d) => b.GroupId == c.Id)
                .LeftJoin((a, b, c, d) => c.StationId == d.Id)
                .Where((a, b, c, d) => a.AlarmLevel.HasValue)
                .Where((a, b, c, d) => _userAndStationRepository.Select.Where(us => us.UserId == AbpSession.UserId && us.GroupId == a.GroupId).Any())
                .WhereIf(!input.StationCode.IsNullOrWhiteSpace(), (a, b, c, d) => d.StationCode.Contains(input.StationCode))
                .WhereIf(!input.StationName.IsNullOrWhiteSpace(), (a, b, c, d) => d.StationName.Contains(input.StationName))
                .WhereIf(!input.DivisionCode.IsNullOrWhiteSpace(), (a, b, c, d) => _divisionRepository.Select.Where(y => d.DivisionId == y.Id && y.DivisionCode.StartsWith(input.DivisionCode)).Any());
        }


        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="dto"></param>
        /// <returns></returns>
        private void ApplySorting(ISelect<RealtimeData, Sensor, GroupInfo, Station> selector, FilterQueryStationDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy((a, b, c, d) => a.SensorCode);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "stationcode asc": selector.OrderBy((a, b, c, d) => a.SensorCode); break;
                case "stationcode desc": selector.OrderByDescending((a, b, c, d) => a.SensorCode); break;
                case "time asc": selector.OrderBy((a, b, c, d) => a.Time); break;
                case "time desc": selector.OrderByDescending((a, b, c, d) => a.Time); break;
                default: selector.OrderByDescending((a, b, c, d) => a.Id); break;
            }
        }

        #endregion

        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<AlarmListDto> GetHistoryList(FilterAlarmDto dto)
        {
            var selector = CreateGetStationListSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, dto);
                selector.Skip(dto.SkipCount).Take(dto.MaxResultCount);
            }

            List<Alarm> entities = selector.ToList();
            var items = ObjectMapper.Map<List<AlarmListDto>>(entities);
            return new PagedResultDto<AlarmListDto>((int)count, items);
        }

        private ISelect<Alarm> CreateGetStationListSelector(FilterAlarmDto dto)
        {
            return _repository.Select
                .Include(x => x.Station)
                .Include(x => x.Group)
                .Include(x => x.Sensor)
                .Where(x => _userAndStationRepository.Select.Where(us => us.UserId == AbpSession.UserId && us.GroupId == x.GroupId).Any())
                .WhereIf(dto.AlarmReasonList != null && dto.AlarmReasonList.Any(), x => dto.AlarmReasonList.Contains(x.AlarmReason))
                .WhereIf(dto.StationId.HasValue, x => x.StationId == dto.StationId)
                .WhereIf(dto.GroupId.HasValue, x => x.GroupId == dto.GroupId)
                .WhereIf(dto.SensorId.HasValue, x => x.SensorId == dto.SensorId)
                .WhereIf(dto.StartTime.HasValue, x => x.Time >= dto.StartTime)
                .WhereIf(dto.EndTime.HasValue, x => x.Time < dto.EndTime);
        }

        private void ApplySorting(ISelect<Alarm> selector, FilterAlarmDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Time);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "time asc": selector.OrderBy(x => x.Time); break;
                case "time desc": selector.OrderByDescending(x => x.Time); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

    }
}
