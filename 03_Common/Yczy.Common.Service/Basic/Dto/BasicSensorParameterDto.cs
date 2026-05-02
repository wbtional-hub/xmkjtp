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
    /// <summary>
    /// 明细dto
    /// </summary>
    [AutoMapFrom(typeof(BasicSensorParameter))]
    public class BasicSensorParameterDto : EntityDto<long>
    {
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
        /// 构筑物类型id
        /// </summary>
        public long StructureTypeId
        { get; set; }

        /// <summary>
        /// 构筑物序号
        /// </summary>
        public string StructureNo
        { get; set; }

        /// <summary>
        /// 监测点Id
        /// </summary>
        public long? MonitoringPointId
        { get; set; }

        /// <summary>
        /// 设备类型id
        /// </summary>
        public long DeviceTypeId
        { get; set; }

        /// <summary>
        /// 设备序号
        /// </summary>
        public string DeviceNo
        { get; set; }

        /// <summary>
        /// 参数类型id
        /// </summary>
        public long ParameterTypeId
        { get; set; }

        /// <summary>
        /// 组名
        /// </summary>
        public string GroupName
        { get; set; }

        /// <summary>
        /// 点位名称
        /// </summary>
        public string TagName
        { get; set; }

        /// <summary>
        /// 注释名
        /// </summary>
        public string NoteName
        { get; set; }

        /// <summary>
        /// 标准编码
        /// </summary>
        public string StandardCode
        { get; set; }

        /// <summary>
        /// Scada位号
        /// </summary>
        public string ScadaCode
        { get; set; }

        /// <summary>
        /// 上报编码
        /// </summary>
        public string ReportedCode
        { get; set; }

        /// <summary>
        /// 业务编码1
        /// </summary>
        public string BusinessCodeOne
        { get; set; }

        /// <summary>
        /// 业务编码2
        /// </summary>
        public string BusinessCodeTwo
        { get; set; }

        /// <summary>
        /// 业务编码3
        /// </summary>
        public string BusinessCodeThree
        { get; set; }

        /// <summary>
        /// 数据类型
        /// </summary>
        public string DataType
        { get; set; }

        /// <summary>
        /// 解析值规则id
        /// </summary>
        public long? ParseValueRuleId
        { get; set; }

        /// <summary>
        /// 解析文本规则id
        /// </summary>
        public long? ParseTextRuleId
        { get; set; }

        /// <summary>
        /// 是系统参数
        /// </summary>
        public bool IsSystematic
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool IsEnabled
        { get; set; }

        /// <summary>
        /// 是否置顶
        /// </summary>
        public bool IsTop
        { get; set; }

        /// <summary>
        /// 是否列表显示
        /// </summary>
        public bool? IsList
        { get; set; }

        /// <summary>
        /// 是否热门
        /// </summary>
        public bool? IsHot
        { get; set; }

        /// <summary>
        /// 单位
        /// </summary>
        public string Unit
        { get; set; }

        /// <summary>
        /// 中文单位
        /// </summary>
        public string ChineseUnit
        { get; set; }

        /// <summary>
        /// 数据精度
        /// </summary>
        public int? DataPrecision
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
        /// 组序号
        /// </summary>
        public int? GroupSerialNumber
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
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

        /// <summary>
        /// 参数6
        /// </summary>
        public string ParameterSix
        { get; set; }

        /// <summary>
        /// 参数7
        /// </summary>
        public string ParameterSeven
        { get; set; }

        /// <summary>
        /// 参数8
        /// </summary>
        public string ParameterEight
        { get; set; }

        /// <summary>
        /// 参数9
        /// </summary>
        public string ParameterNine
        { get; set; }

        /// <summary>
        /// 参数10
        /// </summary>
        public string ParameterTen
        { get; set; }

        #region 计算属性

        /// <summary>
        /// 报警规则名称
        /// </summary>
        public string AlarmRuleName
        { get; set; }

        /// <summary>
        /// 站点名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 构筑物类型名称
        /// </summary>
        public string StructureTypeName
        { get; set; }

        /// <summary>
        /// 监测点名称
        /// </summary>
        public string MonitoringPointName
        { get; set; }

        /// <summary>
        /// 设备类型名称
        /// </summary>
        public string DeviceTypeName
        { get; set; }

        /// <summary>
        /// 参数类型名称
        /// </summary>
        public string ParameterTypeName
        { get; set; }

        /// <summary>
        /// 解析值规则名称
        /// </summary>
        public string ParseValueRuleName
        { get; set; }

        /// <summary>
        /// 解析文本规则名称
        /// </summary>
        public string ParseTextRuleName
        { get; set; }

        /// <summary>
        /// 数据类型名称
        /// </summary>
        public string DataTypeName
        { get; set; }

        /// <summary>
        /// 是否系统的
        /// </summary>
        public string IsSystematicName
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public string IsEnabledName
        { get; set; }

        /// <summary>
        /// 是否置顶
        /// </summary>
        public string IsTopName
        { get; set; }

        /// <summary>
        /// 是否列表
        /// </summary>
        public string IsListName
        { get; set; }

        /// <summary>
        /// 是否热门
        /// </summary>
        public string IsHotName
        { get; set; }

        #endregion
    }
}
