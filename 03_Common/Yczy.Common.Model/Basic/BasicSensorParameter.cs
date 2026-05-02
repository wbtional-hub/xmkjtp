using Abp.Domain.Entities.Auditing;
using Abp.Extensions;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 传感器参数
    /// </summary>
    [Table(Name = "Biz_BasicSensorParameter", DisableSyncStructure = true)]
    public class BasicSensorParameter : AuditedEntity<long>
    {
        /// <summary>
        /// 主键
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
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
        /// 组名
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

        #region 导航属性

        [Navigate(nameof(AlarmRuleId))]
        public AlarmRule AlarmRule
        { get; set; }

        [Navigate(nameof(StationId))]
        public BasicStation Station
        { get; set; }

        [Navigate(nameof(StructureTypeId))]
        public BasicStructureType StructureType
        { get; set; }

        [Navigate(nameof(MonitoringPointId))]
        public BasicMonitoringPoint MonitoringPoint
        { get; set; }

        [Navigate(nameof(DeviceTypeId))]
        public BasicDeviceType DeviceType
        { get; set; }

        [Navigate(nameof(ParameterTypeId))]
        public BasicParameterType ParameterType
        { get; set; }

        /// <summary>
        /// 解析值规则
        /// </summary>
        [Navigate(nameof(ParseValueRuleId))]
        public ParseValueRule ParseValueRule
        { get; set; }

        /// <summary>
        /// 解析文本规则
        /// </summary>
        [Navigate(nameof(ParseTextRuleId))]
        public ParseTextRule ParseTextRule
        { get; set; }

        #endregion

        #region 计算属性

        /// <summary>
        /// 报警规则名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string AlarmRuleName
        {
            get
            {
                if (AlarmRule != null)
                {
                    return AlarmRule.AlarmRuleName;
                }
                return null;
            }
        }

        /// <summary>
        /// 站点名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                if (Station != null)
                {
                    return $"{Station.Name}({Station.Code})";
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 构筑物类型名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string StructureTypeName
        {
            get
            {
                if (StructureType != null)
                {
                    return $"{StructureType.Name}({StructureType.Code})";
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 监测点名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string MonitoringPointName
        {
            get
            {
                if (MonitoringPoint != null)
                {
                    return $"{MonitoringPoint.Name}";
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 监测点类型
        /// </summary>
        [Column(IsIgnore = true)]
        public string TypeName
        {
            get
            {
                if (MonitoringPoint != null)
                {
                    return MonitoringPoint.TypeName;
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 设备类型名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string DeviceTypeName
        {
            get
            {
                if (DeviceType != null)
                {
                    return $"{DeviceType.Name}({DeviceType.Code})";
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 设备名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string DeviceName
        {
            get
            {
                if (DeviceType != null)
                {
                    return $"{DeviceType.Name}{DeviceNo}";
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 参数类型名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string ParameterTypeName
        {
            get
            {
                if (ParameterType != null)
                {
                    return $"{ParameterType.Name}({ParameterType.Code})";
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 参数名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string ParameterName
        {
            get
            {
                if (ParameterType != null)
                {
                    return ParameterType.Name;
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 解析值规则名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string ParseValueRuleName
        {
            get
            {
                if (ParseValueRule != null)
                {
                    return ParseValueRule.Name;
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 解析文本规则名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string ParseTextRuleName
        {
            get
            {
                if (ParseTextRule != null)
                {
                    return ParseTextRule.Name;
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 数据类型名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string DataTypeName
        {
            get
            {
                if (!DataType.IsNullOrWhiteSpace())
                {
                    switch (DataType)
                    {
                        case "switch": return "开关量";
                        case "analog": return "模拟量";
                        case "cumulative": return "累计量";
                        case "fixed": return "固定量";
                        case "parsed": return "解析量";
                        default: return string.Empty;
                    }
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 是否系统的
        /// </summary>
        [Column(IsIgnore = true)]
        public string IsSystematicName
        {
            get
            {
                return IsSystematic ? "是" : "否";
            }
        }

        /// <summary>
        /// 是否启用
        /// </summary>
        [Column(IsIgnore = true)]
        public string IsEnabledName
        {
            get
            {
                return IsEnabled ? "是" : "否";
            }
        }

        /// <summary>
        /// 是否置顶
        /// </summary>
        [Column(IsIgnore = true)]
        public string IsTopName
        {
            get
            {
                return IsTop ? "是" : "否";
            }
        }

        /// <summary>
        /// 是否列表显示
        /// </summary>
        [Column(IsIgnore = true)]
        public string IsListName
        {
            get
            {
                if (!IsList.HasValue)
                {
                    return null;
                }
                return IsList.Value ? "是" : "否";
            }
        }

        /// <summary>
        /// 是否热门
        /// </summary>
        [Column(IsIgnore = true)]
        public string IsHotName
        {
            get
            {
                if (!IsHot.HasValue)
                {
                    return null;
                }
                return IsHot.Value ? "是" : "否";
            }
        }

        #endregion
    }
}
