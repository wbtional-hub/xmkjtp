using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Common.Logging;
using Vibrant.InfluxDB.Client;

namespace DeviceMonitor
{
    public class InfluxdDBManager
    {
        #region 单例模式

        private static readonly InfluxdDBManager instance = new InfluxdDBManager();

        // 显式静态构造函数告诉C＃编译器
        // 不要将类型标记为BeforeFieldInit
        static InfluxdDBManager()
        {
        }

        private InfluxdDBManager()
        {
        }

        public static InfluxdDBManager Instance
        {
            get
            {
                return instance;
            }
        }

        #endregion

        private readonly ILog _logger = LogManager.GetLogger("info");

        private InfluxClient _client;

        private string _databaseUri = ConfigurationManager.AppSettings["DatabaseUri"];

        private string _databaseName = ConfigurationManager.AppSettings["DatabaseName"];

        private string _measurementName = ConfigurationManager.AppSettings["MeasurementName"];

        private string _username = ConfigurationManager.AppSettings["Username"];

        private string _password = ConfigurationManager.AppSettings["Password"];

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
        /// 客户端
        /// </summary>
        public InfluxClient Client
        {
            get { return _client; }
        }

        public void Stop()
        {
            _client.Dispose();
        }

        public void Insert(IList<InfluxdbHistoryData> data)
        {
            _client.WriteAsync(_databaseName, _measurementName, data).GetAwaiter().GetResult();
        }
    }
}
