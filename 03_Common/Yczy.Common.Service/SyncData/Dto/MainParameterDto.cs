using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 主要参数dto
    /// </summary>
    public class MainParameterDto
    {
        /// <summary>
        /// 主键id
        /// </summary>
        public string Id
        { get; set; }

        /// <summary>
        /// 报警规则id
        /// </summary>
        public long? AlarmRuleId
        { get; set; }

        /// <summary>
        /// 场站id
        /// </summary>
        public string StationId
        { get; set; }

        /// <summary>
        /// 场站名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 参数名称
        /// </summary>
        public string ParameterName
        { get; set; }

        /// <summary>
        /// 标准编码
        /// </summary>
        public string Code
        { get; set; }

        /// <summary>
        /// 上报编码
        /// </summary>
        public string ReportedCode
        { get; set; }

        /// <summary>
        /// 数据类型
        /// </summary>
        public string DataType
        { get; set; }

        /// <summary>
        /// 数据精度
        /// </summary>
        public string DataFormat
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
        /// 值规则函数名
        /// </summary>
        public string ParseValueFn
        { get; set; }

        /// <summary>
        /// 文本规则函数名
        /// </summary>
        public string ParseTextFn
        { get; set; }

        /// <summary>
        /// 参数1
        /// </summary>
        public string ParameterOne
        { get; set; }

        /// <summary>
        /// 参数2
        /// </summary>
        public string ParameterTwo
        { get; set; }

        /// <summary>
        /// 参数3
        /// </summary>
        public string ParameterThree
        { get; set; }

        /// <summary>
        /// 参数4
        /// </summary>
        public string ParameterFour
        { get; set; }

        /// <summary>
        /// 参数5
        /// </summary>
        public string ParameterFive
        { get; set; }
    }
}
