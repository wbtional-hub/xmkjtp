using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警参数
    /// </summary>
    public class ParameterOfAlarmDto : EntityDto<long>
    {
        /// <summary>
        /// 场站id
        /// </summary>
        public long StationId
        { get; set; }

        /// <summary>
        /// 厂站名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 注释名
        /// </summary>
        public string NoteName
        { get; set; }

        /// <summary>
        /// 数据类型
        /// </summary>
        public string DataType
        { get; set; }

        /// <summary>
        /// 单位
        /// </summary>
        public string Unit
        { get; set; }

        /// <summary>
        /// 参考上限值
        /// </summary>
        public double? ReferenceUpperLimit
        { get; set; }

        /// <summary>
        /// 参考下限值
        /// </summary>
        public double? ReferenceLowerLimit
        { get; set; }

        /// <summary>
        /// 报警级别
        /// </summary>
        public string AlarmLevel
        { get; set; }

        /// <summary>
        /// 报警类型
        /// </summary>
        public string AlarmType
        { get; set; }

        /// <summary>
        /// 值
        /// </summary>
        public double? Value
        { get; set; }

        /// <summary>
        /// 文本
        /// </summary>
        public string Text
        { get; set; }

        /// <summary>
        /// 时间
        /// </summary>
        public DateTime Time
        { get; set; }
    }
}
