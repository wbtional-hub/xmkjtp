using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// Iot
    /// </summary>
    public interface IIotAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 查询实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<ParameterOfStationDto> QueryRealtimeData(FilterRealtimeDto dto);

        /// <summary>
        /// 查询历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryDataListDto> QueryHistoricalData(FilterHistoryDataDto dto);

        /// <summary>
        /// 刷新
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryData> RefreshRealtimeData(FilterRealtimeDto dto);

        /// <summary>
        /// 远控
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        Task<Result> RemoteOperation(SimpleOperationInputDto dto);


        /// <summary>
        /// 获取报警通知
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<AlarmNoticeListDto> GetAlarmNoticeList(FilterAlarmNoticeDto dto);
    }
}
