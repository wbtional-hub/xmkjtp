using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 恒值报警规则接口
    /// </summary>
    public interface IConstantValueAlarmRuleAppService : IBaseAppService<ConstantValueAlarmRule,ConstantValueAlarmRuleListDto,ConstantValueAlarmRuleDetailDto,FilterConstantValueAlarmRuleDto,CreateConstantValueAlarmRuleDto,UpdateConstantValueAlarmRuleDto>
    {

    }
}
