using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 场站参数Dto
    /// </summary>
    [AutoMapFrom(typeof(BasicSensorParameter))]
    public class ParameterOfStationDto : EntityDto<long>
    {
        /// <summary>
        /// 场站id
        /// </summary>
        public long StationId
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
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }

        /// <summary>
        /// 值
        /// </summary>
        [IgnoreMap]
        public double? Value
        { get; set; }

        /// <summary>
        /// 文本
        /// </summary>
        [IgnoreMap]
        public string Text
        { get; set; }

        /// <summary>
        /// 时间
        /// </summary>
        [IgnoreMap]
        public DateTime Time
        { get; set; }
    }
}
