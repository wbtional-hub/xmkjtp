using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using Abp.Web.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 公共查询
    /// </summary>
    public interface IPublicQueryDataAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 获取带构筑物的站点
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        ListResultDto<BasicStationListDto> GetStationListWithStructures();

        /// <summary>
        /// 获取构筑物
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicStructureListDto> GetStructureList(FilterBasicStructureDto dto);

        /// <summary>
        /// 查询站点列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<BasicStationListDto> GetStationList(FilterBasicStationDto dto);

        /// <summary>
        /// 获取参数列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<ParameterListDto> GetParameterList(FilterParameterDto dto);

        /// <summary>
        /// 获取分组的参数列表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<ParameterGroupDto> GetParameterListByGroup(FilterParameterDto dto);

        /// <summary>
        /// 刷新参数列表
        /// </summary>
        /// <param name="parameterIdList"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryData> RefreshParameterList(List<string> parameterIdList);

        /// <summary>
        /// 获取一个参数历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryDataListDto> GetAllHistoryDataList(FilterHistoryDataDto dto);

        /// <summary>
        /// 获取一个参数指定级别历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<HistoryDataListDto> GetAllListByLevel(FilterHistoryDataDto dto);

        /// <summary>
        /// 分页获取一个参数历史数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        PagedResultDto<HistoryDataListDto> GetHistoryDataList(FilterHistoryDataDto dto);

        /// <summary>
        /// 导出
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage Export(FilterHistoryDataDto dto);

        /// <summary>
        /// 导出水压
        /// </summary>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage ExportWaterPressure(DateTime startExportDate, long parameterId);

        /// <summary>
        /// 查询泵站日报表
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage ExportPumpStationDailyReport([FromUri] DateTime startExportDate);

        /// <summary>
        /// 导出日报表文件
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage ExportPumpStationDailyReport([FromUri] DateTime startExportDate, [FromUri] long stationId);

        /// <summary>
        /// 导出日报表文件
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="endExportDate"></param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage ExportPumpStationDailyReport([FromUri] DateTime startExportDate, DateTime endExportDate, [FromUri] long stationId);

        /// <summary>
        /// 获取日报表数据
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <returns></returns>
        [HttpGet]
        List<PumpStationDailyReportDto> GetPumpStationDailyReport(DateTime startExportDate);


        /// <summary>
        /// 获取日报表数据
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        [HttpGet]
        List<PumpStationDailyReportDto> GetPumpStationDailyReport(DateTime startExportDate, long stationId);


        /// <summary>
        /// 获取日报表数据
        /// </summary>
        /// <param name="startExportDate"></param>
        /// <param name="endExportDate"></param>
        /// <param name="stationId"></param>
        /// <returns></returns>
        [HttpGet]
        List<PumpStationDailyReportDto> GetPumpStationDailyReport(DateTime startExportDate, DateTime endExportDate, long stationId);
    }
}
