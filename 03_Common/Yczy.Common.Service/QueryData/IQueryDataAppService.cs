using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Authorization;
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
    /// 实时数据接口
    /// </summary>
    [AbpAllowAnonymous]
    public interface IQueryDataAppService : IApplicationService, ITransientDependency
    {
        /*
        /// <summary>
        /// 获取站点数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<QueryStationListDto> GetStationList(FilterQueryStationDto dto);

        /// <summary>
        /// 根据传感器编码查询实时数据
        /// </summary>
        /// <param name="sensorCode"></param>
        /// <returns></returns>
        [HttpGet]
        RealtimeData GetBySensorCode(string sensorCode);

        /// <summary>
        /// 根据id查询实时数据
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        [HttpGet]
        RealtimeData GetById(long id);
        */

        /// <summary>
        /// 获取站点列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicStationListDto> GetBasicStationList(FilterBasicStationDto dto);

        /// <summary>
        /// 获取实时数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<QueryBasicStationListDto> GetRealtimeDataList(FilterBasicStationDto dto);

        /// <summary>
        /// 刷新实时数据
        /// </summary>
        /// <param name="stationIdList"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryData> RefreshRealtimeDataList(List<string> stationIdList);

        /// <summary>
        /// 根据参数id列表刷新实时数据
        /// </summary>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryData> RefreshDataByParameter(List<string> parameterIdList);

        /// <summary>
        /// 获取全部历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryDataListDto> GetAllHistoryDataList(FilterHistoryDataDto dto);

        /// <summary>
        /// 分页获取一个传感器历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<HistoryDataListDto> GetHistoryDataList(FilterHistoryDataDto dto);

        /// <summary>
        /// 分页获取报警列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<HistoryData> GetAlarmedList(FilterAlarmedDataDto dto);

        /// <summary>
        /// 获取
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        ListResultDto<StationAndParameterCountDto> GetStationAndParameterCount();

        /// <summary>
        /// 获取带参数的场站列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<QueryStationWithParameterListDto> GetStationWithParameterList(FilterStationWithParameterDto dto);

        /// <summary>
        /// 获取带参数的构筑物列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<QueryStructureWithParameterListDto> GetStructureWithParameterList(FilterStructureWithParameterDto dto);

        /// <summary>
        /// 获取最新的报警数据列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<ParameterOfAlarmDto> GetLatestAlarmList(FilterLatestAlarmListDto dto);

        /// <summary>
        /// 获取历史的报警数据列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<ParameterOfAlarmDto> GetHistoryAlarmList(FilterHistoryAlarmListDto dto);

        /*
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
        */
    }
}
