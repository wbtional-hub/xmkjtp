using Common.Logging;
using Quartz;
using Quartz.Impl;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Diagnostics;
using System.Linq;
using System.ServiceProcess;
using System.Text;
using System.Threading.Tasks;

namespace SmsSender
{
    partial class MainService : ServiceBase
    {
        private readonly ILog _logger = LogManager.GetLogger(string.Empty);

        private readonly IScheduler _scheduler = StdSchedulerFactory.GetDefaultScheduler();

        public MainService()
        {
            InitializeComponent();
        }

        protected override void OnStart(string[] args)
        {
            // TODO: 在此处添加代码以启动服务。
            _scheduler.Start();
            InfluxDBManager.Instance.Init();

            Sender.Instance.Send("13616003734", "会当凌绝顶,一览众山小");

            //InfluxDBManager.Instance.GetLatestList(new List<string>() { "1111", "222" });
            _logger.Info("启动服务");
        }

        protected override void OnStop()
        {
            // TODO: 在此处添加代码以执行停止服务所需的关闭操作。
            _scheduler.Shutdown();
            _logger.Info("停止服务");
        }

        public void Test()
        {
            OnStart(null);
        }
    }
}
