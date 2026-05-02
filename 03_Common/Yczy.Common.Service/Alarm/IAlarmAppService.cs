using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警服务接口
    /// </summary>
    public interface IAlarmAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 获取历史报警列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<AlarmListDto> GetHistoryList(FilterAlarmDto dto);

        /// <summary>
        /// 获取实时报警列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<RealtimeAlarmListDto> GetRealtimeList(FilterQueryStationDto dto);

    }
}
