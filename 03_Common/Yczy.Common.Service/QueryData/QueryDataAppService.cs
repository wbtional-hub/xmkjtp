using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Extensions;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 查询数据服务
    /// </summary>
    public class QueryDataAppService : ApplicationService, IQueryDataAppService
    {
        private const char ZERO = '0';

        private readonly IBasicStationRepository _stationRepository;

        private readonly IBasicMonitoringPointRepository _monitoringPointRepository;

        private readonly IBasicSensorParameterRepository _basicSensorParameterRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public QueryDataAppService(IBasicStationRepository stationRepository, IBasicMonitoringPointRepository monitoringPointRepository, IBasicSensorParameterRepository basicSensorParameterRepository)
        {
            _stationRepository = stationRepository;
            _monitoringPointRepository = monitoringPointRepository;
            _basicSensorParameterRepository = basicSensorParameterRepository;
        }

        /// <summary>
        /// 获取列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<BasicStationListDto> GetBasicStationList(FilterBasicStationDto dto)
        {
            var selector = CreateGetListSelector2(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting2(selector, dto);
            }
            List<BasicStation> entities = selector.ToTreeList();
            List<BasicStationListDto> dtoList = ObjectMapper.Map<List<BasicStationListDto>>(entities);
            return new ListResultDto<BasicStationListDto>(dtoList);
        }

        private ISelect<BasicStation> CreateGetListSelector2(FilterBasicStationDto dto)
        {
            return _stationRepository.Select
                .WhereIf(!dto.Key.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Key) || x.Code.Contains(dto.Key) || x.Pinyin.Contains(dto.Key))
                .WhereIf(!dto.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Name))
                .WhereIf(!dto.Code.IsNullOrWhiteSpace(), x => x.Code.Contains(dto.Code))
                .WhereIf(!dto.Pinyin.IsNullOrWhiteSpace(), x => x.Pinyin.Contains(dto.Pinyin))
                .WhereIf(dto.ParentId.HasValue, x => x.ParentId.Equals(dto.ParentId))
                .WhereIf(dto.LevelValue.HasValue, x => x.LevelValue.Equals(dto.LevelValue));
        }

        private void ApplySorting2(ISelect<BasicStation> selector, FilterBasicStationDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderBy(x => x.SerialNumber);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "code asc": selector.OrderBy(x => x.Code); break;
                case "code desc": selector.OrderByDescending(x => x.Code); break;
                default: selector.OrderBy(x => x.SerialNumber); break;
            }
        }

        /*
         
         #region 获取站点数据

        /// <summary>
        /// 获取站点数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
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

        private ISelect<Station> CreateGetStationListSelector(FilterQueryStationDto input)
        {
            return _stationRepository.Select
                .Include(x => x.Division)
                .IncludeMany(x => x.GroupList, y => 
                    y.IncludeMany(g => g.SensorList, s => s.Include(p => p.RealtimeData).OrderBy(o => o.SerialNumber))
                    .Where(g => _userAndStationRepository.Select.Where(q => q.UserId == AbpSession.UserId && q.GroupId == g.Id).Any())
                    .OrderBy(g => g.SerialNumber)
                )
                .Where(x => _userAndStationRepository.Select.Where(y => y.UserId == AbpSession.UserId && y.StationId == x.Id).Any())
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

        #endregion

        /// <summary>
        /// 获取实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<RealtimeData> GetRealtimeDataList(FilterRealtimeDataDto dto)
        {
            var selector = CreateGetListSelector(dto);
            string sql = selector.ToSql();
            List<RealtimeData> entities = selector.Count(out long count).OrderBy(x => x.Id).ToList();
            return new ListResultDto<RealtimeData>(entities);
        }
        */

        /// <summary>
        /// 获取实时数据列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<QueryBasicStationListDto> GetRealtimeDataList(FilterBasicStationDto dto)
        {
            var selector = CreateGetListSelector(dto);
            selector.Count(out long count);
            if (count > 0)
            {
                ApplySorting(selector, dto);
            }
            List<BasicStation> entities = selector.ToList();
            List<QueryBasicStationListDto> dtoList = ObjectMapper.Map<List<QueryBasicStationListDto>>(entities);
            return new ListResultDto<QueryBasicStationListDto>(dtoList);
        }

        private readonly List<string> _pipeNetworkCodeList = new List<string>() { "301201", "301202", "302201", "302202", "303201", "304207", "305201" };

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


        /// <summary>
        /// 获取最新数据
        /// </summary>
        /// <param name="stationIdList"></param>
        /// <returns></returns>
        public List<HistoryData> RefreshRealtimeDataList(List<string> stationIdList)
        {
            return InfluxDBManager.Instance.GetLatestList(stationIdList);
        }

        /// <summary>
        /// 获取最新数据
        /// </summary>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        public List<HistoryData> RefreshDataByParameter(List<string> parameterIdList)
        {
            return InfluxDBManager.Instance.GetLatestListByParameter(parameterIdList);
        }

        /// 获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<HistoryDataListDto> GetAllHistoryDataList(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetAllList(dto);
        }

        /// <summary>
        /// 分页获取历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<HistoryDataListDto> GetHistoryDataList(FilterHistoryDataDto dto)
        {
            return InfluxDBManager.Instance.GetList(dto);
        }

        /// <summary>
        /// 分页获取报警数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<HistoryData> GetAlarmedList(FilterAlarmedDataDto dto)
        {
            return InfluxDBManager.Instance.GetAlarmedList(dto);
        }

        /// <summary>
        /// 
        /// </summary>
        /// <returns></returns>
        public ListResultDto<StationAndParameterCountDto> GetStationAndParameterCount()
        {
            List<StationAndParameterCountDto> list = new List<StationAndParameterCountDto>();

            List<BasicStation> data = _stationRepository.Select
                .IncludeMany(x => x.ParameterList,
                    then => then
                        .Where(p => p.IsEnabled == true)
                        .OrderBy(p => p.SerialNumber)
                        .OrderBy(p => p.StandardCode)
                )
                .Where(x => x.LevelValue == 4 && x.IsEnabled == true).OrderBy(x => x.Code).ToList();

            data.ForEach(x =>
            {
                list.Add(new StationAndParameterCountDto() { Id = x.Id, Name = x.Name, Code = x.Code, Count = x.ParameterList?.Count });
            });
            return new ListResultDto<StationAndParameterCountDto>(list);
        }

        /// <summary>
        /// 获取带参数的场站列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<QueryStationWithParameterListDto> GetStationWithParameterList(FilterStationWithParameterDto dto)
        {
            List<BasicStation> data = _stationRepository.Select
                .IncludeMany(x => x.ParameterList,
                    then => then
                        .Where(p => p.IsEnabled == true && p.IsList == true)
                        .OrderBy(p => p.SerialNumber)
                        .OrderBy(p => p.StandardCode)
                )
                .Where(x => x.LevelValue == 4 && x.IsEnabled == true && x.IsTop == true)
                .WhereIf(dto.ParentId.HasValue, x => x.ParentId == dto.ParentId)
                .WhereIf(!dto.Name.IsNullOrWhiteSpace(), x => x.Name.Contains(dto.Name))
                .WhereIf(!dto.Pinyin.IsNullOrWhiteSpace(), x => x.Pinyin.Contains(dto.Pinyin))
                .WhereIf(!dto.Code.IsNullOrWhiteSpace(), x => x.Code.StartsWith(dto.Code))
                .OrderBy(x => x.Code)
                .ToList();

            #region 查询Influxdb最新数据，根据parameterIdList获取historyDataList
            List<string> parameterIdList = new List<string>();
            data.ForEach(x =>
            {
                parameterIdList.AddRange(x.ParameterList.Select(y => y.Id.ToString()).ToList());
            });
            List<HistoryData> historyDataList = InfluxDBManager.Instance.GetLatestListByParameter(parameterIdList);
            #endregion

            #region 把Influxdb最新数据设置到返回结果
            List<QueryStationWithParameterListDto> dtoList = ObjectMapper.Map<List<QueryStationWithParameterListDto>>(data);
            dtoList.ForEach(x =>
            {
                x.ParameterList.ForEach(y =>
                {
                    var historyData = historyDataList.Where(z => z.ParameterId == y.Id.ToString()).FirstOrDefault();
                    if (historyData != null)
                    {
                        y.Time = historyData.Time;
                        y.Value = historyData.Value;
                        y.Text = historyData.Text;
                    }
                });
            });
            #endregion

            return new ListResultDto<QueryStationWithParameterListDto>(dtoList);
        }

        /// <summary>
        /// 获取带参数的构筑物列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<QueryStructureWithParameterListDto> GetStructureWithParameterList(FilterStructureWithParameterDto dto)
        {
            var parameterList = _basicSensorParameterRepository.Select
                .Include(p => p.StructureType)
                .Where(p => p.IsEnabled == true && p.IsTop == true)
                .WhereIf(dto.StationId.HasValue, p => p.StationId == dto.StationId)
                .WhereIf(!dto.StationId.HasValue, p => p.StationId == -1)
                .WhereIf(!dto.Name.IsNullOrWhiteSpace(), p => p.StructureType.Name.Contains(dto.Name))
                .OrderBy(p => p.StructureType.SerialNumber)
                .OrderBy(p => p.SerialNumber)
                .OrderBy(p => p.StandardCode)
                .ToList();

            List<QueryStructureWithParameterListDto> structureList = parameterList.GroupBy(p => new { p.StructureTypeId, p.StructureNo, p.StructureType.Name }).Select(p =>
                  new QueryStructureWithParameterListDto()
                  {
                      Name = p.Key.Name + p.Key.StructureNo.TrimStart(ZERO),
                      StructureTypeId = p.Key.StructureTypeId,
                      StructureNo = p.Key.StructureNo,
                      ParameterList = ObjectMapper.Map<List<ParameterOfStationDto>>(p)
                  }
            ).ToList();

            #region 查询Influxdb最新数据，根据parameterIdList获取historyDataList
            List<string> parameterIdList = parameterList.Select(p => p.Id.ToString()).ToList();
            List<HistoryData> historyDataList = InfluxDBManager.Instance.GetLatestListByParameter(parameterIdList);
            #endregion

            #region 把Influxdb最新数据设置到返回结果
            List<ParameterOfStationDto> dtoList = ObjectMapper.Map<List<ParameterOfStationDto>>(parameterList);
            dtoList.ForEach(y =>
            {
                var historyData = historyDataList.Where(z => z.ParameterId == y.Id.ToString()).FirstOrDefault();
                if (historyData != null)
                {
                    y.Time = historyData.Time;
                    y.Value = historyData.Value;
                    y.Text = historyData.Text;
                }
            });
            #endregion

            structureList.ForEach(s =>
            {
                s.ParameterList.ForEach(y =>
                {
                    var historyData = historyDataList.Where(z => z.ParameterId == y.Id.ToString()).FirstOrDefault();
                    if (historyData != null)
                    {
                        y.Time = historyData.Time;
                        y.Value = historyData.Value;
                        y.Text = historyData.Text;
                    }
                });
            });

            return new ListResultDto<QueryStructureWithParameterListDto>(structureList);
        }

        /// <summary>
        /// 获取最新的报警数据列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<ParameterOfAlarmDto> GetLatestAlarmList(FilterLatestAlarmListDto dto)
        {
            return InfluxDBManager.Instance.GetLatestAlarmList(dto.StationId, dto.TimeRange);
        }

        /// <summary>
        /// 获取历史的报警数据列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<ParameterOfAlarmDto> GetHistoryAlarmList(FilterHistoryAlarmListDto dto)
        {
            return InfluxDBManager.Instance.GetHistoryAlarmList(dto);
        }
    }
}
