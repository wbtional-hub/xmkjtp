using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Abp.Extensions;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Vibrant.InfluxDB.Client;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// InfluxDB管理器
    /// </summary>
    public class InfluxDBManager
    {
        #region 单例模式

        private static readonly InfluxDBManager instance = new InfluxDBManager();

        // 显式静态构造函数告诉C＃编译器
        // 不要将类型标记为BeforeFieldInit
        static InfluxDBManager()
        {
        }

        private InfluxDBManager()
        {
        }

        public static InfluxDBManager Instance
        {
            get
            {
                return instance;
            }
        }

        #endregion

        private InfluxClient _client;

        private string _databaseUri = ConfigurationManager.AppSettings["DatabaseUri"];

        private readonly string _databaseName = ConfigurationManager.AppSettings["DatabaseName"];

        private string _username = ConfigurationManager.AppSettings["Username"];

        private string _password = ConfigurationManager.AppSettings["Password"];

        private readonly string _realtimeHistoryData = ConfigurationManager.AppSettings["Realtime"];

        private readonly string _minuteHistoryData = ConfigurationManager.AppSettings["Minute"];

        private readonly string _hourlyHistoryData = ConfigurationManager.AppSettings["Hourly"];

        private readonly string _dailyHistoryData = ConfigurationManager.AppSettings["Daily"];

        /// <summary>
        /// 查询记录总数
        /// </summary>
        private readonly string _countSql = "select count(value) from history_data where parameter_id = '{0}' and time >= '{1}' and time <= '{2}' ";

        /// <summary>
        /// 查询记录
        /// </summary>
        private readonly string _selectSql = "select * from history_data where parameter_id = '{0}' and time >= '{1}' and time < '{2}' order by time {3} limit {4} offset {5}";

        /// <summary>
        /// 分组统计的查询记录总数
        /// </summary>
        private readonly string _countSqlForGroupStatistics = @"select count(number) from (select count(value) as number from history_data where parameter_id = '{0}' and time >= '{1}' and time <= '{2}' group by time({3}) fill(none))";

        /// <summary>
        /// 分组统计的查询记录
        /// </summary>
        private readonly string _selectSqlForGroupStatistics = @"select time,
    station_id,
    structure_id,
    parameter_id,
    data_type,
    alarm_level,
    alarm_type,
    first(value) as value,
    text 
from history_data where parameter_id = '{0}' and time >= '{1}' and time <= '{2}' group by time({3}) fill(none) order by time {4} limit {5} offset {6}";

        private readonly string _countAlarmedSql = "select count(value) from {0} where time >= '{1}' and time <= '{2}' {3}";

        private readonly string _selectAlarmedSql = "select * from {0} where time >= '{1}' and time < '{2}' {3} order by time {4} limit {5} offset {6}";

        /// <summary>
        /// 查询所有数据
        /// </summary>
        private readonly string _selectAllSql = "select * from history_data where parameter_id = '{0}' and time >= '{1}' and time < '{2}' order by time {3}";

        /// <summary>
        /// 分组统计的查询所有数据
        /// </summary>
        private readonly string _selectAllSqlForGroupStatistics = @"select 
time,
station_id,
structure_id,
parameter_id,
data_type,
alarm_level,
alarm_type,
first(value) as value,
text
from history_data where parameter_id = '{0}' and time >= '{1}' and time < '{2}' group by time({3}) fill(none) order by time {4}";

        /// <summary>
        /// 分组统计的导出所有数据
        /// </summary>
        private readonly string _exportAllSqlForGroupStatistics = @"select 
time,
first(value) as value,
min(value) as min_value,
max(value) as max_value,
round(mean(value) * 1000) / 1000 as mean_value
from history_data 
where parameter_id = '{0}' and time >= '{1}' and time < '{2}' group by time({3}) fill(none) order by time {4}";



        private readonly string _selectAllSqlByLevel = @"select 
time,
station_id,
structure_id,
parameter_id,
data_type,
alarm_level,
alarm_type,
first(value) as value,
text 
from history_data where parameter_id = '{0}' and time >= '{1}' and time < '{2}' group by time({3}) fill(none) order by time {4}";

        private readonly string[] _timeRangeArray = new string[] { "10m", "30m", "1h", "12h", "24h" };

        private const string REALTIME = "";
        private const string MINUTE = "minute";
        private const string HOURLY = "hourly";
        private const string DAILY = "daily";
        private const string INFLUXDB_DATETIME_FORMAT = "yyyy-MM-ddTHH:mm:ssZ";

        /// <summary>
        /// 初始化
        /// </summary>
        public void Init()
        {
            if (!string.IsNullOrWhiteSpace(_username) && !string.IsNullOrWhiteSpace(_password))
            {
                _client = new InfluxClient(new Uri(_databaseUri), _username, _password);
            }
            else
            {
                _client = new InfluxClient(new Uri(_databaseUri));
            }
        }

        /// <summary>
        /// 停止
        /// </summary>
        public void Stop()
        {
            _client.Dispose();
        }

        public PagedResultDto<HistoryDataListDto> GetList(FilterHistoryDataDto dto)
        {
            PagedResultDto<HistoryDataListDto> result = new PagedResultDto<HistoryDataListDto>();
            List<HistoryDataListDto> list = new List<HistoryDataListDto>();

            StringBuilder sqlBuilder = new StringBuilder();
            if (!dto.TimeLevel.HasValue || dto.TimeLevel.Value == TimeLevel.Default)
            {
                //无分组统计
                sqlBuilder.AppendFormat(_countSql,
                dto.ParameterId,
                dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT));
            }
            else
            {
                //分组统计
                sqlBuilder.AppendFormat(_countSqlForGroupStatistics,
                dto.ParameterId,
                dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                GetGroupByTimeValue(dto.TimeLevel.Value));
            }


            var countResult = _client.ReadAsync<CountData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (!countResult.Results.Any())
            {
                return result;
            }
            var series = countResult.Results.First().Series;
            if (series.Any())
            {
                result.TotalCount = series.First().Rows.First().Count;
            }
            else
            {
                return result;
            }

            sqlBuilder.Clear();
            if (!dto.TimeLevel.HasValue || dto.TimeLevel.Value == TimeLevel.Default)
            {
                //无分组统计
                sqlBuilder.AppendFormat(_selectSql,
                dto.ParameterId,
                dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                GetSorting(dto.Sorting),
                dto.MaxResultCount,
                dto.SkipCount);
            }
            else
            {
                //分组统计
                sqlBuilder.AppendFormat(_selectSqlForGroupStatistics,
                dto.ParameterId,
                dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                GetGroupByTimeValue(dto.TimeLevel.Value),
                GetSorting(dto.Sorting),
                dto.MaxResultCount,
                dto.SkipCount);
            }

            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                var resultDetails = resultSet.Results.First();
                foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
                {
                    list.AddRange(item.Rows.MapTo<List<HistoryDataListDto>>());
                }
                result.Items = list;
            }
            return result;
        }

        public List<HistoryDataListDto> GetAllList(FilterHistoryDataDto dto)
        {
            List<HistoryDataListDto> result = new List<HistoryDataListDto>();
            StringBuilder sqlBuilder = new StringBuilder();

            if (!dto.TimeLevel.HasValue || dto.TimeLevel.Value == TimeLevel.Default)
            {
                //无分组统计
                sqlBuilder.AppendFormat(_selectAllSql,
                    dto.ParameterId,
                    dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    GetSorting(dto.Sorting));
            }
            else
            {
                //分组统计
                sqlBuilder.AppendFormat(_selectAllSqlForGroupStatistics,
                    dto.ParameterId,
                    dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    GetGroupByTimeValue(dto.TimeLevel.Value),
                    GetSorting(dto.Sorting));
            }

            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                var resultDetails = resultSet.Results.First();
                foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
                {
                    result.AddRange(item.Rows.MapTo<List<HistoryDataListDto>>());
                }
            }
            return result;
        }

        public List<HistoryDataListDto> GetAllListByLevel(FilterHistoryDataDto dto)
        {
            List<HistoryDataListDto> result = new List<HistoryDataListDto>();
            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat(_selectAllSqlByLevel,
                dto.ParameterId,
                dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                GetGroupByTimeValue(dto.TimeLevel.Value),
                GetSorting(dto.Sorting));

            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                var resultDetails = resultSet.Results.First();
                foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
                {
                    result.AddRange(item.Rows.MapTo<List<HistoryDataListDto>>());
                }
            }
            return result;
        }

        private string GetGroupByTimeValue(TimeLevel timeLevel)
        {
            if (timeLevel == TimeLevel.FiveMinutes)
            {
                return "5m";
            }
            else if (timeLevel == TimeLevel.OneMinutes)
            {
                return "1m";
            }
            else if (timeLevel == TimeLevel.TenMinutes)
            {
                return "10m";
            }
            else if (timeLevel == TimeLevel.FifteenMinutes)
            {
                return "15m";
            }
            else if (timeLevel == TimeLevel.ThirtyMinutes)
            {
                return "30m";
            }
            else if (timeLevel == TimeLevel.AnHour)
            {
                return "1h";
            }
            else if (timeLevel == TimeLevel.OneDay)
            {
                return "1d";
            }
            else
            {
                return "1m"; ;
            }
        }

        /// <summary>
        /// 获取报警列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public PagedResultDto<HistoryData> GetAlarmedList(FilterAlarmedDataDto dto)
        {
            PagedResultDto<HistoryData> result = new PagedResultDto<HistoryData>();
            List<HistoryData> list = new List<HistoryData>();

            StringBuilder filter = new StringBuilder();
            if (dto.AlarmLevel == "1" || dto.AlarmLevel == "2" || dto.AlarmLevel == "3")
            {
                filter.AppendFormat(" and alarm_level='{0}'", dto.AlarmLevel);
            }
            else
            {
                filter.Append(" and (alarm_level='1' or alarm_level='2' or alarm_level='3')");
            }
            if (dto.AlarmType == "OutOfUpperLimit" || dto.AlarmType == "OutOfLowerLimit")
            {
                filter.AppendFormat(" and alarm_type='{0}'", dto.AlarmType);
            }

            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat(_countAlarmedSql,
                GetTabelName(dto.TimeLevel),
                dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                filter.ToString());

            var countResult = _client.ReadAsync<CountData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (!countResult.Results.Any())
            {
                return result;
            }
            var series = countResult.Results.First().Series;
            if (series.Any())
            {
                result.TotalCount = series.First().Rows.First().Count;
            }
            else
            {
                return result;
            }

            sqlBuilder.Clear();
            sqlBuilder.AppendFormat(_selectAlarmedSql,
                GetTabelName(dto.TimeLevel),
                dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                filter.ToString(),
                GetSorting(dto.Sorting),
                dto.MaxResultCount,
                dto.SkipCount);

            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                var resultDetails = resultSet.Results.First();
                foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
                {
                    list.AddRange(item.Rows);
                }
                result.Items = list;
            }
            return result;
        }

        /// <summary>
        /// 获取水压数据
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="parameterId"></param>
        /// <returns></returns>
        public List<HistoryData> GetWaterPressureList(DateTime startExportDate, long parameterId)
        {
            List<HistoryData> list = new List<HistoryData>();
            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat("SELECT FIRST(value) as value,data_type,parameter_id,structure_id,station_id FROM history_data where  parameter_id='{2}' and time >= '{0}' and time < '{1}' group by time(15m) fill(null)",
                startExportDate.ToString(INFLUXDB_DATETIME_FORMAT),
                startExportDate.AddDays(2).ToString(INFLUXDB_DATETIME_FORMAT),
                parameterId);
            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                var resultDetails = resultSet.Results.First();
                foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
                {
                    list.AddRange(item.Rows);
                }
            }
            return list;
        }

        /// <summary>
        /// 获取泵站日报表
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        public List<HistoryData> GetPumpStationDailyReport(DateTime startExportDate, List<long> parameterIdList)
        {
            string filterSql = parameterIdList.Aggregate(
                new StringBuilder(),
                (sb, s) => (sb.Length == 0 ? sb : sb.Append(" or ")).AppendFormat("parameter_id='{0}'", s),
                sb => sb.Length == 0 ? sb.ToString() : sb.ToString());

            List<HistoryData> list = new List<HistoryData>();
            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat("SELECT FIRST(value) as value,text,data_type,parameter_id,structure_id,station_id FROM history_data where ({2}) and time >= '{0}' and time < '{1}' group by parameter_id, time(1h) fill(null)",
                startExportDate.ToString("yyyy-MM-ddT00:00:00Z"),
                startExportDate.AddDays(1).ToString("yyyy-MM-ddT00:05:00Z"),
                filterSql);
            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                foreach (var resultDetails in resultSet.Results)
                {
                    if (resultDetails.Series.Any())
                    {
                        foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
                        {
                            list.AddRange(item.Rows);
                        }
                    }
                }
            }
            return list;
        }

        /// <summary>
        /// 获取泵站日报表
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="endExportDate"></param>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        public List<HistoryData> GetPumpStationDailyReport(DateTime startExportDate, DateTime endExportDate, List<long> parameterIdList)
        {
            string filterSql = parameterIdList.Aggregate(
                new StringBuilder(),
                (sb, s) => (sb.Length == 0 ? sb : sb.Append(" or ")).AppendFormat("parameter_id='{0}'", s),
                sb => sb.Length == 0 ? sb.ToString() : sb.ToString());

            List<HistoryData> list = new List<HistoryData>();
            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat("SELECT FIRST(value) as value,text,data_type,parameter_id,structure_id,station_id FROM history_data where ({2}) and time >= '{0}' and time < '{1}' group by parameter_id, time(1h) fill(null)",
                startExportDate.ToString("yyyy-MM-ddT00:00:00Z"),
                endExportDate.AddDays(1).ToString("yyyy-MM-ddT00:05:00Z"),
                filterSql);
            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                foreach (var resultDetails in resultSet.Results)
                {
                    if (resultDetails.Series.Any())
                    {
                        foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
                        {
                            list.AddRange(item.Rows);
                        }
                    }
                }
            }
            return list;
        }

        private string GetTabelName(string timeLevel)
        {
            if (timeLevel == REALTIME)
            {
                return _realtimeHistoryData;
            }
            if (timeLevel == MINUTE)
            {
                return _minuteHistoryData;
            }
            else if (timeLevel == HOURLY)
            {
                return _hourlyHistoryData;
            }
            else if (timeLevel == DAILY)
            {
                return _dailyHistoryData;
            }
            return _realtimeHistoryData;
        }

        private string GetSorting(string sorting)
        {
            if (sorting.IsNullOrWhiteSpace())
            {
                return "desc";
            }
            sorting = sorting.Trim().ToLower();
            if (sorting == "asc")
            {
                return "asc";
            }
            else
            {
                return "desc";
            }
        }

        /// <summary>
        /// 获取最新的数据
        /// </summary>
        /// <returns></returns>
        public List<HistoryData> GetLatestList(List<string> stationIdList)
        {
            List<HistoryData> result = new List<HistoryData>();
            if (stationIdList == null || !stationIdList.Any())
            {
                return result;
            }

            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat("SELECT last(value) as value,text,data_type,station_id,parameter_id,alarm_level,alarm_type FROM {0} where ", _realtimeHistoryData);
            sqlBuilder.Append(stationIdList.Aggregate(
                new StringBuilder(),
                (sb, s) => (sb.Length == 0 ? sb : sb.Append(" or ")).AppendFormat("station_id='{0}'", s),
                sb => sb.Length == 0 ? sb.ToString() : sb.ToString()));
            sqlBuilder.Append(" group by parameter_id");

            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (!resultSet.Results.Any())
            {
                return result;
            }
            var resultDetails = resultSet.Results[0];
            foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
            {
                List<HistoryData> rows = item.Rows;
                result.AddRange(rows);
            }
            return result;
        }

        /// <summary>
        /// 获取最新的报警数据列表
        /// </summary>
        /// <returns></returns>
        public List<ParameterOfAlarmDto> GetLatestAlarmList(string stationId, string timeRange)
        {
            List<HistoryData> historyDataList = new List<HistoryData>();
            List<ParameterOfAlarmDto> result = new List<ParameterOfAlarmDto>();
            if (timeRange.IsNullOrWhiteSpace() || !_timeRangeArray.Contains(timeRange))
            {
                timeRange = "1h";
            }
            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat("SELECT last(value) as value,text,data_type,station_id,parameter_id,alarm_level,alarm_type FROM {0} where (alarm_level='1' or alarm_level='2' or alarm_level='3')", _realtimeHistoryData);
            sqlBuilder.AppendFormat(" and time >= '{0}'", GetStartTime(timeRange));
            if (!stationId.IsNullOrWhiteSpace())
            {
                sqlBuilder.AppendFormat(" and station_id='{0}'", stationId);
            }
            sqlBuilder.Append(" group by parameter_id");

            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (!resultSet.Results.Any())
            {
                return result;
            }
            var resultDetails = resultSet.Results[0];
            foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
            {
                List<HistoryData> rows = item.Rows;
                historyDataList.AddRange(rows);
            }

            historyDataList.OrderByDescending(d => d.Time).ToList().ForEach(d =>
              {
                  SimpleParameterDto mainParameterDto = RedisHelper.Get<SimpleParameterDto>($"Parameter:{d.ParameterId}");
                  if (mainParameterDto != null)
                  {
                      ParameterOfAlarmDto dto = new ParameterOfAlarmDto();
                      dto.Id = Convert.ToInt64(d.ParameterId);
                      dto.StationId = Convert.ToInt64(d.StationId);
                      dto.Value = d.Value;
                      dto.Text = d.Text;
                      dto.Time = d.Time;
                      dto.AlarmLevel = d.AlarmLevel;
                      dto.AlarmType = d.AlarmType;
                      dto.DataType = d.DataType;
                      dto.StationName = mainParameterDto.StationName;
                      dto.NoteName = mainParameterDto.NoteName;
                      dto.ReferenceUpperLimit = mainParameterDto.ReferenceUpperLimit;
                      dto.ReferenceLowerLimit = mainParameterDto.ReferenceLowerLimit;
                      dto.Unit = mainParameterDto.Unit;
                      result.Add(dto);
                  }
              });
            return result;
        }

        /// <summary>
        /// 获取历史的报警数据列表
        /// </summary>
        /// <returns></returns>
        public PagedResultDto<ParameterOfAlarmDto> GetHistoryAlarmList(FilterHistoryAlarmListDto dto)
        {
            PagedResultDto<ParameterOfAlarmDto> result = new PagedResultDto<ParameterOfAlarmDto>();

            #region 处理StartTime和EndTime为空值、大小错误，时间跨度过大问题，处理MaxResultCount，SkipCount值范围问题

            var now = DateTime.Now;
            if (!dto.StartTime.HasValue && !dto.EndTime.HasValue)
            {
                dto.StartTime = now.AddDays(-1);
            }
            else if (dto.StartTime.HasValue && !dto.EndTime.HasValue)
            {
                dto.EndTime = dto.StartTime.Value.AddDays(1);
            }
            else if (!dto.StartTime.HasValue && dto.EndTime.HasValue)
            {
                dto.StartTime = dto.EndTime.Value.AddDays(-1);
            }
            else if (dto.StartTime > dto.EndTime)
            {
                dto.EndTime = dto.StartTime.Value.AddDays(1);
            }
            //else if ((dto.EndTime.Value - dto.StartTime.Value).TotalDays > 7)
            //{
            //    dto.EndTime = dto.StartTime.Value.AddDays(1);
            //}

            if (dto.MaxResultCount <= 0)
            {
                dto.MaxResultCount = 20;
            }
            if (dto.SkipCount < 0)
            {
                dto.SkipCount = 0;
            }

            #endregion

            #region 过滤条件SQL

            StringBuilder filterBuilder = new StringBuilder();
            if (dto.StartTime.HasValue)
            {
                filterBuilder.AppendFormat(" and time >= '{0}'", dto.StartTime.Value.ToString(INFLUXDB_DATETIME_FORMAT));
            }
            if (dto.EndTime.HasValue)
            {
                filterBuilder.AppendFormat(" and time <= '{0}'", dto.EndTime.Value.ToString(INFLUXDB_DATETIME_FORMAT));
            }
            if (!dto.StationId.IsNullOrWhiteSpace())
            {
                filterBuilder.AppendFormat(" and station_id='{0}'", dto.StationId);
            }
            if (!dto.ParameterId.IsNullOrWhiteSpace())
            {
                filterBuilder.AppendFormat(" and parameter_id='{0}'", dto.ParameterId);
            }
            if (!dto.AlarmLevel.IsNullOrWhiteSpace())
            {
                filterBuilder.AppendFormat(" and alarm_level='{0}'", dto.AlarmLevel);
            }
            if (!dto.AlarmType.IsNullOrWhiteSpace())
            {
                filterBuilder.AppendFormat(" and alarm_type='{0}'", dto.AlarmType);
            }

            #endregion

            #region 统计总数SQL

            List<ParameterOfAlarmDto> items = new List<ParameterOfAlarmDto>();
            StringBuilder countBuilder = new StringBuilder();
            countBuilder.AppendFormat("SELECT count(value) FROM {0} where (alarm_level='1' or alarm_level='2' or alarm_level='3')", _realtimeHistoryData);
            countBuilder.Append(filterBuilder.ToString());
            var countResult = _client.ReadAsync<CountData>(_databaseName, countBuilder.ToString()).GetAwaiter().GetResult();
            if (!countResult.Results.Any())
            {
                result.TotalCount = 0;
                result.Items = items;
                return result;
            }

            var series = countResult.Results.First().Series;
            if (series.Any())
            {
                result.TotalCount = series.First().Rows.First().Count;
            }
            else
            {
                result.TotalCount = 0;
                result.Items = items;
                return result;
            }
            #endregion

            #region 查询列表SQL

            StringBuilder selectBuilder = new StringBuilder();
            selectBuilder.AppendFormat("select * from {0} where (alarm_level='1' or alarm_level='2' or alarm_level='3')", _realtimeHistoryData);
            selectBuilder.Append(filterBuilder.ToString());
            selectBuilder.AppendFormat(" order by time {0} limit {1} offset {2}", GetSorting(dto.Sorting), dto.MaxResultCount, dto.SkipCount);
            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, selectBuilder.ToString()).GetAwaiter().GetResult();
            if (!resultSet.Results.Any())
            {
                return result;
            }

            List<HistoryData> historyDataList = new List<HistoryData>();
            var resultDetails = resultSet.Results[0];
            foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
            {
                List<HistoryData> rows = item.Rows;
                historyDataList.AddRange(rows);
            }

            historyDataList.ForEach(d =>
            {
                SimpleParameterDto mainParameterDto = RedisHelper.Get<SimpleParameterDto>($"Parameter:{d.ParameterId}");
                if (mainParameterDto != null)
                {
                    ParameterOfAlarmDto parameterOfAlarmDto = new ParameterOfAlarmDto();
                    parameterOfAlarmDto.Id = Convert.ToInt64(d.ParameterId);
                    parameterOfAlarmDto.StationId = Convert.ToInt64(d.StationId);
                    parameterOfAlarmDto.Value = d.Value;
                    parameterOfAlarmDto.Text = d.Text;
                    parameterOfAlarmDto.Time = d.Time;
                    parameterOfAlarmDto.AlarmLevel = d.AlarmLevel;
                    parameterOfAlarmDto.AlarmType = d.AlarmType;
                    parameterOfAlarmDto.DataType = d.DataType;
                    parameterOfAlarmDto.StationName = mainParameterDto.StationName;
                    parameterOfAlarmDto.NoteName = mainParameterDto.NoteName;
                    parameterOfAlarmDto.ReferenceUpperLimit = mainParameterDto.ReferenceUpperLimit;
                    parameterOfAlarmDto.ReferenceLowerLimit = mainParameterDto.ReferenceLowerLimit;
                    parameterOfAlarmDto.Unit = mainParameterDto.Unit;
                    items.Add(parameterOfAlarmDto);
                }
            });
            result.Items = items;
            #endregion

            return result;
        }

        /// <summary>
        /// 获取最新的数据
        /// </summary>
        /// <returns></returns>
        public List<HistoryData> GetLatestListByParameter(List<string> parameterIdList)
        {
            List<HistoryData> result = new List<HistoryData>();
            if (parameterIdList == null || !parameterIdList.Any())
            {
                return result;
            }

            StringBuilder sqlBuilder = new StringBuilder();
            sqlBuilder.AppendFormat("SELECT last(value) as value,text,data_type,station_id,parameter_id FROM {0} where ", _realtimeHistoryData);
            sqlBuilder.Append(parameterIdList.Aggregate(
                new StringBuilder(),
                (sb, s) => (sb.Length == 0 ? sb : sb.Append(" or ")).AppendFormat("parameter_id='{0}'", s),
                sb => sb.Length == 0 ? sb.ToString() : sb.ToString()));
            sqlBuilder.Append(" group by parameter_id");

            var resultSet = _client.ReadAsync<HistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (!resultSet.Results.Any())
            {
                return result;
            }
            var resultDetails = resultSet.Results[0];
            foreach (InfluxSeries<HistoryData> item in resultDetails.Series)
            {
                List<HistoryData> rows = item.Rows;
                result.AddRange(rows);
            }
            return result;
        }

        /// <summary>
        /// 获取开始时间
        /// </summary>
        /// <param name="timeRange">时间范围</param>
        /// <returns></returns>
        private string GetStartTime(string timeRange)
        {
            DateTime now = DateTime.Now;
            if (timeRange == "10m")
            {
                now = now.AddMinutes(-10);
            }
            else if (timeRange == "30m")
            {
                now = now.AddMinutes(-30);
            }
            else if (timeRange == "1h")
            {
                now = now.AddHours(-1);
            }
            else if (timeRange == "12h")
            {
                now = now.AddHours(-12);
            }
            else if (timeRange == "24h")
            {
                now = now.AddDays(-1);
            }
            else
            {
                now = now.AddHours(-1);
            }
            return now.ToString(INFLUXDB_DATETIME_FORMAT);
        }

        /// <summary>
        /// 导出全部数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public List<ExportHistoryDataListDto> ExportAllList(FilterHistoryDataDto dto)
        {
            List<ExportHistoryDataListDto> result = new List<ExportHistoryDataListDto>();
            StringBuilder sqlBuilder = new StringBuilder();

            if (!dto.TimeLevel.HasValue || dto.TimeLevel.Value == TimeLevel.Default)
            {
                //无分组统计
                sqlBuilder.AppendFormat(_selectAllSql,
                    dto.ParameterId,
                    dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    GetSorting(dto.Sorting));
            }
            else
            {
                //分组统计
                sqlBuilder.AppendFormat(_exportAllSqlForGroupStatistics,
                    dto.ParameterId,
                    dto.StartTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    dto.EndTime.ToString(INFLUXDB_DATETIME_FORMAT),
                    GetGroupByTimeValue(dto.TimeLevel.Value),
                    GetSorting(dto.Sorting));
            }

            var resultSet = _client.ReadAsync<ExportHistoryData>(_databaseName, sqlBuilder.ToString()).GetAwaiter().GetResult();
            if (resultSet.Results.Any())
            {
                var resultDetails = resultSet.Results.First();
                foreach (InfluxSeries<ExportHistoryData> item in resultDetails.Series)
                {
                    result.AddRange(item.Rows.MapTo<List<ExportHistoryDataListDto>>());
                }
            }
            return result;
        }
    }
}
