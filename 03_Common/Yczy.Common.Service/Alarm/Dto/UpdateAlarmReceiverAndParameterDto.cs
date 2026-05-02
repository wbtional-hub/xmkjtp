using Abp.Application.Services.Dto;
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
    /// 更新
    /// </summary>
    [AutoMapTo(typeof(AlarmReceiverAndParameter))]
    public class  UpdateAlarmReceiverAndParameterDto : EntityDto<long>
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
