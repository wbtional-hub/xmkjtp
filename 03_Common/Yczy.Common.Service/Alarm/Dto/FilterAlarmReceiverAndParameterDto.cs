using Abp.Application.Services.Dto;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤
    /// </summary>
    public class FilterAlarmReceiverAndParameterDto : PagedAndSortedResultRequestDto
    {
        public long? AlarmReceiverId
        { get; set; }

        public long? StationId
        { get; set; }

        public long? ParameterId
        { get; set; }

        public string Key
        { get; set; }

        public bool? ReceiveLevelOneAlarm
        { get; set; }

        public bool? ReceiveLevelTwoAlarm
        { get; set; }

        public bool? ReceiveLevelThreeAlarm
        { get; set; }

      
    }
}
