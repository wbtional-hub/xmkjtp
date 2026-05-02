using Quartz;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DeviceMonitor
{
    /// <summary>
    /// 响应时长检测
    /// </summary>
    public class ResponseDurationDetectionJob : IJob
    {
        public void Execute(IJobExecutionContext context)
        {
            //ResponseDurationDetector.Instance.Detect().GetAwaiter();
        }
    }
}
