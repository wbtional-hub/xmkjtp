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
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警流程
    /// </summary>
    public interface IAlarmProcessAppService : IBaseAppService<AlarmProcess, AlarmProcessListDto, AlarmProcessDto, FilterAlarmProcessDto, CreateAlarmProcessDto, UpdateAlarmProcessDto>
    {
        /// <summary>
        /// 处理中
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        [HttpPost]
        Result Processing(ProcessingAlarmProcessDto input);

        /// <summary>
        /// 处理完成
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        [HttpPost]
        Result Processed(ProcessedAlarmProcessDto input);

        /// <summary>
        /// 统计
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        ListResultDto<AlarmProcessStatisticsDto> Statistics(FilterAlarmProcessSimpleDto dto);

        /// <summary>
        /// 导出报表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage ExportReport(FilterAlarmProcessSimpleDto dto);


        /// <summary>
        /// 导出记录
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        HttpResponseMessage ExportReportList(FilterAlarmProcessDto dto);

        /// <summary>
        /// 发送短信
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool SendSms(SendSmsDto dto);
    }
}
