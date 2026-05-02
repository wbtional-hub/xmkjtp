using Abp.Application.Services;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// /报警规则
    /// </summary>
    public interface IAlarmRuleAppService : IBaseAppService<AlarmRule, AlarmRuleListDto, AlarmRuleDetailDto, FilterAlarmRuleDto, CreateAlarmRuleDto, UpdateAlarmRuleDto>
    {

        /// <summary>
        /// 获取指定参数的报警规则明细
        /// </summary>
        /// <param name="parameterId"></param>
        /// <returns></returns>
        [HttpGet]
        AlarmRuleDetailDto GetByParameterId(long parameterId);
    }
}
