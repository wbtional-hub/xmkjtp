using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新报警规则和参数
    /// </summary>
    public class UpdateAlarmRuleAndParameterDto : EntityDto<long>
    {
        /// <summary>
        /// 报警规则Id
        /// </summary>
        public long? AlarmRuleId
        { get; set; }
    }
}
