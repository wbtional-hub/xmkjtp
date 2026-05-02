using Abp.Web.Models;
using System.Net.Http;
using System.Web.Http;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 组织服务接口
    /// </summary>
    public interface IBasicSensorParameterAppService : IBaseAppService<BasicSensorParameter, BasicSensorParameterListDto, BasicSensorParameterDto, FilterBasicSensorParameterDto, CreateBasicSensorParameterDto, UpdateBasicSensorParameterDto>
    {
        /// <summary>
        /// 保存
        /// </summary>
        /// <param name="dto"></param>
        [HttpPost]
        bool Save(SaveBasicSensorParameterDto dto);

        /// <summary>
        /// 导出
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage Export(FilterBasicSensorParameterDto dto);

        /// <summary>
        /// 更新报警规则
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool UpdateAlarmRule(UpdateBasicSensorParameterOfAlarmRuleIdDto dto);

        /// <summary>
        /// 更新报警规则2
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool UpdateAlarmRuleTwo(UpdateAlarmRuleAndParameterDto dto);


        /// <summary>
        /// 更新报警限制
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool UpdateReferenceLimit(UpdateReferenceLimitDto dto);

        /// <summary>
        /// 删除报警规则
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool RemoveAlarmRule(UpdateBasicSensorParameterOfAlarmRuleIdDto dto);
    }
}