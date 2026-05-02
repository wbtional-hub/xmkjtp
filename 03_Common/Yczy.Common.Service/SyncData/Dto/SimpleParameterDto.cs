using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 简单参数dto
    /// </summary>
    public class SimpleParameterDto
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
        public long StationId
        { get; set; }

        /// <summary>
        /// 场站上报编码
        /// </summary>
        public string StationReportedCode
        { get; set; }

        /// <summary>
        /// 场站名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 构筑物id
        /// </summary>
        public long? StructureId
        { get; set; }

        /// <summary>
        /// 构筑物名称
        /// </summary>
        public string StructureName
        { get; set; }

        /// <summary>
        /// 组名
        /// </summary>
        public string GroupName
        { get; set; }

        /// <summary>
        /// 组序号
        /// </summary>
        public int? GroupSerialNumber
        { get; set; }

        /// <summary>
        /// 参数名称
        /// </summary>
        public string TagName
        { get; set; }

        /// <summary>
        /// 注释名称
        /// </summary>
        public string NoteName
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
        /// 子参数列表
        /// </summary>
        public List<ChildParameterDto> ChildParameterList
        { get; set; }
    }
}
