using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤恒值报警规则dto
    /// </summary>
    public class FilterConstantValueAlarmRuleDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 报警规则名称
        /// </summary>
        public string AlarmRuleName
        { get; set; }

        /// <summary>
        /// 报警类型，手机短信、微信
        /// </summary>
        public string AlarmType
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool? IsEnabled
        { get; set; }
    }
}
