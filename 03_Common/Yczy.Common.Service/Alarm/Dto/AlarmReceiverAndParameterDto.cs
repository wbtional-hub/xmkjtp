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
    /// 明细
    /// </summary>
    [AutoMapFrom(typeof(AlarmReceiverAndParameter))]
    public class AlarmReceiverAndParameterDto : EntityDto<long>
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

        public string RealName
        { get; set; }

        public string StationName
        { get; set; }

        public string StructureTypeName
        { get; set; }

        public string NoteName
        { get; set; }
    }
}
