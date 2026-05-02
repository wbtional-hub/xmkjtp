using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Vibrant.InfluxDB.Client;

namespace SmsSender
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

        private readonly string _databaseUri = ConfigurationManager.AppSettings["DatabaseUri"];

        private readonly string _databaseName = ConfigurationManager.AppSettings["DatabaseName"];

        private readonly string _username = ConfigurationManager.AppSettings["Username"];

        private readonly string _password = ConfigurationManager.AppSettings["Password"];

        private readonly string _realtimeHistoryData = ConfigurationManager.AppSettings["Realtime"];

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
            sqlBuilder.AppendFormat("SELECT last(value) as value,station_id,parameter_id,data_type FROM {0} where ", _realtimeHistoryData);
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
    }
}
