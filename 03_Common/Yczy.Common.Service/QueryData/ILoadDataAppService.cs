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
    /// 加载数据服务
    /// </summary>
    public interface ILoadDataAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 获取实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<QueryBasicStationListDto> Load(FilterBasicStationDto dto);



        /// <summary>
        /// 根据参数id列表刷新实时数据
        /// </summary>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryData> Refresh(string[] parameterIdList);

        /// <summary>
        /// 获取离线消息
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        OfflineStationCountDto GetOfflineCount();


        /// <summary>
        /// 获取站点未确认报警通知条数
        /// </summary>
        /// <param name="stationId"></param>
        /// <returns></returns>
        [HttpGet]
        long GetUnconfirmedCount([FromUri]long stationId);


        /// <summary>
        /// 获取离线站点
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        List<OfflineStationMainDto> GetOfflineStation();

        /// <summary>
        /// 获取离线监测点
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        List<OfflineStationMainDto> GetOfflineMonitoringPoint();
    }
}
