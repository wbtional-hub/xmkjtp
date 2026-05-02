using Flurl.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Utils;

namespace DeviceMonitor
{
    public class ResponseDurationDetector
    {
        private const string ACQUISITION_DEVICE = "MainAcquisitionDevice";

        private const string DATA_SOURCE = "DeviceMonitor";

        private const string DATA_TYPE = "analog";

        #region 单例模式

        private static readonly ResponseDurationDetector instance = new ResponseDurationDetector();

        // 显式静态构造函数告诉C＃编译器
        // 不要将类型标记为BeforeFieldInit
        static ResponseDurationDetector()
        {

        }

        private ResponseDurationDetector()
        {

        }

        public static ResponseDurationDetector Instance
        {
            get
            {
                return instance;
            }
        }

        #endregion

        private TaskSchedulerEx _taskEx = new TaskSchedulerEx(20, 30);

        public async Task Detect()
        {
            List<MainAcquisitionDevice> acquisitionDeviceList = GetData();
            if (!acquisitionDeviceList.Any())
            {
                return;
            }
            foreach (var acquisitionDevice in acquisitionDeviceList)
            {
                await _taskEx.Run(async (device) =>
                {
                    MainAcquisitionDevice currentDevice = device as MainAcquisitionDevice;
                    double val = await GetResponseDuration(currentDevice.DetectUrl);
                    InfluxdbHistoryData historyData = new InfluxdbHistoryData();
                    historyData.Time = DateTime.Now;
                    historyData.StationId = currentDevice.StationId.ToString();
                    historyData.ParameterId = currentDevice.SensorParameterId.ToString();
                    historyData.Value = val;
                    historyData.DataSource = DATA_SOURCE;
                    historyData.DataType = DATA_TYPE;
                    InfluxdDBManager.Instance.Insert(new List<InfluxdbHistoryData>() { historyData });

                }, acquisitionDevice);
            }
        }

        private List<MainAcquisitionDevice> GetData()
        {
            return RedisHelper.Get<List<MainAcquisitionDevice>>(ACQUISITION_DEVICE);
        }

        private async Task<double> GetResponseDuration(string url)
        {
            System.Diagnostics.Stopwatch stopWatch = new System.Diagnostics.Stopwatch();
            int i = 1;
        mark:
            try
            {
                stopWatch.Start();
                IFlurlResponse res = await url.WithTimeout(10).GetAsync();
                stopWatch.Stop();
            }
            catch (FlurlHttpTimeoutException)
            {
                if (i <= 3)
                {
                    i++;
                    stopWatch.Reset();
                    goto mark;
                }
                stopWatch.Stop();
            }
            catch (FlurlHttpException)
            {
                stopWatch.Stop();
            }
            return double.Parse(stopWatch.Elapsed.TotalMilliseconds.ToString("0"));
        }
    }
}
