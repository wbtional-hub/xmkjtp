using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Abp.Extensions;
using AutoMapper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 
    /// </summary>
    [AutoMapFrom(typeof(BasicSensorParameter))]
    public class QueryBasicSensorParameterListDto
    {
        private string _noteName;

        /// <summary>
        /// 主键
        /// </summary>
        [JsonProperty(PropertyName = "i")]
        public long Id
        { get; set; }

        /// <summary>
        /// 监测点名称
        /// </summary>
        [JsonProperty(PropertyName = "mpn")]
        public string MonitoringPointName
        { get; set; }

        /// <summary>
        /// 监测点类型
        /// </summary>
        [JsonProperty(PropertyName = "tn")]
        public string TypeName
        { get; set; }

        /// <summary>
        /// 字段
        /// </summary>
        [JsonIgnore]
        public string ParameterName
        { get; set; }

        /// <summary>
        /// 注释名
        /// </summary>
        [JsonProperty(PropertyName = "f")]
        public string NoteName
        {
            get { return _noteName.IsNullOrEmpty() ? ParameterName : _noteName; }
            set { _noteName = value; }
        }

        /// <summary>
        /// 值
        /// </summary>
        [IgnoreMap]
        [JsonProperty(PropertyName = "v")]
        public double? Val
        { get; set; }

        /// <summary>
        /// 文字
        /// </summary>
        [IgnoreMap]
        [JsonProperty(PropertyName = "txt")]
        public string Text
        { get; set; }

        /// <summary>
        /// 单位
        /// </summary>
        [JsonProperty(PropertyName = "u")]
        public string Unit
        { get; set; }

        /// <summary>
        /// 数据类型
        /// </summary>
        [JsonProperty(PropertyName = "d")]
        public string DataType
        { get; set; }
    }
}
