using Common.Logging;
using CSRedis;
using Newtonsoft.Json;
using Quartz;
using Quartz.Impl;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DeviceMonitor
{
    public sealed class Bootstrap
    {
        private static readonly ILog _logger = LogManager.GetLogger("info");

        private static readonly IScheduler _scheduler = StdSchedulerFactory.GetDefaultScheduler();

        public static void Init()
        {
            try
            {
                //设置JsonConvert的DefaultSettings
                JsonSerializerSettings setting = new JsonSerializerSettings();
                setting.DateFormatHandling = DateFormatHandling.MicrosoftDateFormat;
                setting.DateFormatString = "yyyy-MM-dd HH:mm:ss.fff";
                JsonConvert.DefaultSettings = new Func<JsonSerializerSettings>(() =>
                {
                    return setting;
                });

                RedisHelper.Initialization(new CSRedisClient(ConfigurationManager.AppSettings["Redis"]));
                InfluxdDBManager.Instance.Init();
                _scheduler.Start();
            }
            catch (Exception ex)
            {
                _logger.Error(ex);
            }
        }

        public static void Stop()
        {
            _scheduler.Shutdown();
        }
    }
}
