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
    /// 报警通知服务
    /// </summary>
    public interface IAlarmNoticeAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 获取报警通知列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<AlarmNoticeListDto> GetList(FilterAlarmNoticeDto dto);

        /// <summary>
        /// 获取报警记录数
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        long GetCount(FilterAlarmNoticeDto dto);

        /// <summary>
        /// 确认全部数据
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        bool ConfirmAllData();


        /// <summary>
        /// 确认全部数据
        /// </summary>
        /// <returns></returns>
        [HttpPost]
        bool ConfirmData([FromBody] List<long> idList);
    }
}
