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

namespace Yczy.Common.Service
{
    /// <summary>
    /// 
    /// </summary>
    public interface ISharingAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 获取站点数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<QueryStationListDto> GetStationList(FilterQueryStationDto dto);


        /// <summary>
        /// 获取实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<RealtimeData> GetRealtimeDataList(FilterRealtimeDataDto dto);

        /// <summary>
        /// 分页获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<HistoryDataListDto> GetHistoryDataList(FilterHistoryDataDto dto);

        /// <summary>
        /// 获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryDataListDto> GetAllHistoryDataList(FilterHistoryDataDto dto);
    }
}
