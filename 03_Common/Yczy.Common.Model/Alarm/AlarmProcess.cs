using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 报警处理
    /// </summary>
    [Table(Name = "Biz_AlarmProcess", DisableSyncStructure = true)]
    public class AlarmProcess : Entity<long>
    {
        // <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long StationId
        { get; set; }

        public long? StructureId
        { get; set; }

        public long ParameterId
        { get; set; }

        /// <summary>
        /// 场站名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 构筑物名称
        /// </summary>
        public string StructureName
        { get; set; }

        /// <summary>
        /// 位号名称
        /// </summary>
        public string ParameterName
        { get; set; }

        /// <summary>
        /// 位号值
        /// </summary>
        public double? ParameterValue
        { get; set; }

        /// <summary>
        /// 单位
        /// </summary>
        public string ParameterUnit
        { get; set; }

        /// <summary>
        /// 参考值
        /// </summary>
        public double? ReferenceValue
        { get; set; }

        /// <summary>
        /// 报警类型
        /// </summary>
        public string AlarmType
        { get; set; }

        /// <summary>
        /// 报警级别
        /// </summary>
        public int AlarmLevel
        { get; set; }

        /// <summary>
        /// 标题，一级超下限报警
        /// </summary>
        public string Title
        { get; set; }

        /// <summary>
        /// 报警时间
        /// </summary>
        public DateTime Time
        { get; set; }

        /// <summary>
        /// 创建时间
        /// </summary>
        public DateTime CreateTime
        { get; set; }

        /// <summary>
        /// 处理状态
        /// </summary>
        public string CurrentStatus
        { get; set; }

        /// <summary>
        /// 处理中通知状态
        /// </summary>
        public string ProcessingNotificatioStatus
        { get; set; }

        /// <summary>
        /// 处理完通知状态
        /// </summary>
        public string ProcessedNotificatioStatus
        { get; set; }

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
        /// 处理中提交时间
        /// </summary>
        public DateTime? ProcessingSubmittedTime
        { get; set; }

        /// <summary>
        /// 处理中提交人
        /// </summary>
        public string ProcessingSubmitter
        { get; set; }

        /// <summary>
        /// 处理中的短信内容
        /// </summary>
        public string ProcessingSmsContent
        { get; set; }

        /// <summary>
        /// 处理中的短信数据
        /// </summary>
        public string ProcessingSmsData
        { get; set; }

        /// <summary>
        /// 处理中的短信接受人
        /// </summary>
        public string ProcessingSmsReceiver
        { get; set; }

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
        /// 处理完提交时间
        /// </summary>
        public DateTime? ProcessedSubmittedTime
        { get; set; }

        /// <summary>
        /// 处理完提交人
        /// </summary>
        public string ProcessedSubmitter
        { get; set; }

        /// <summary>
        /// 处理中的短信内容
        /// </summary>
        public string ProcessedSmsContent
        { get; set; }

        /// <summary>
        /// 处理完的短信数据
        /// </summary>
        public string ProcessedSmsData
        { get; set; }

        /// <summary>
        /// 处理完的短信接受人
        /// </summary>
        public string ProcessedSmsReceiver
        { get; set; }
    }
}
