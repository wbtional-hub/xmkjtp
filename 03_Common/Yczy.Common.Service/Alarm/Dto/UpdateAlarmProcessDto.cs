using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    [AutoMapTo(typeof(AlarmProcess))]
    public class UpdateAlarmProcessDto : EntityDto<long>
    {
        /// <summary>
        /// 报警原因
        /// </summary>
        public string AlarmReason
        { get; set; }

        /// <summary>
        /// 处理措施
        /// </summary>
        public string Measures
        { get; set; }

        /// <summary>
        /// 到场处理时间
        /// </summary>
        public DateTime? ArrivalTime
        { get; set; }

        /// <summary>
        /// 预计影响时段
        /// </summary>
        public string AffectedPeriod
        { get; set; }

        /// <summary>
        /// 处理中提交人
        /// </summary>
        public string ProcessingSubmitter
        { get; set; }
    }

    /// <summary>
    /// 处理中
    /// </summary>
    [AutoMapTo(typeof(AlarmProcess))]
    public class ProcessingAlarmProcessDto : EntityDto<long>
    {
        /// <summary>
        /// 报警原因
        /// </summary>
        public string AlarmReason
        { get; set; }

        /// <summary>
        /// 处理措施
        /// </summary>
        public string Measures
        { get; set; }

        /// <summary>
        /// 到场处理时间
        /// </summary>
        public DateTime? ArrivalTime
        { get; set; }

        /// <summary>
        /// 预计影响时段
        /// </summary>
        public string AffectedPeriod
        { get; set; }

        /// <summary>
        /// 处理中提交人
        /// </summary>
        public string ProcessingSubmitter
        { get; set; }

        public bool SendSms
        { get; set; }
    }

    /// <summary>
    /// 处理完
    /// </summary>
    [AutoMapTo(typeof(AlarmProcess))]
    public class ProcessedAlarmProcessDto : EntityDto<long>
    {
        /// <summary>
        /// 处理结果
        /// </summary>
        public string ProcessedResult
        { get; set; }

        /// <summary>
        /// 处理完成时间
        /// </summary>
        public DateTime? ProcessedTime
        { get; set; }

        /// <summary>
        /// 造成影响
        /// </summary>
        public string Effect
        { get; set; }

        /// <summary>
        /// 处理完提交人
        /// </summary>
        public string ProcessedSubmitter
        { get; set; }

        public bool SendSms
        { get; set; }
    }
}
