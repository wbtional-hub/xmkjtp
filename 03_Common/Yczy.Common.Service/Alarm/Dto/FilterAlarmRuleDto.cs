using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterAlarmRuleDto : PagedAndSortedResultRequestDto
    {
        public string AlarmRuleName
        { get; set; }

        public string AlarmType
        { get; set; }

        public string LimitType
        { get; set; }
        /// <summary>
        /// 是否启用
        /// </summary>
        public bool? IsEnabled
        { get; set; }
        /// <summary>
        /// 是否启用报警处理
        /// </summary>
        public bool? EnableAlarmProcess
        { get; set; }
    }
}
