using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 创建
    /// </summary>
    [AutoMapTo(typeof(AlarmReceiverAndParameter))]
    public class  CreateAlarmReceiverAndParameterDto
    {
        public long AlarmReceiverId
        { get; set; }

        public long ParameterId
        { get; set; }

        public bool ReceiveLevelOneAlarm
        { get; set; }

        public bool ReceiveLevelTwoAlarm
        { get; set; }

        public bool ReceiveLevelThreeAlarm
        { get; set; }
    }
}
