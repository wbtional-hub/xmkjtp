using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Abp.Extensions;
using AutoMapper.Configuration.Annotations;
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
    [AutoMapTo(typeof(BasicSensorParameter))]
    public class UpdateBasicSensorParameterDto : EntityDto<long>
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
        /// 监测点Id
        /// </summary>
        public long? MonitoringPointId
        { get; set; }

        /// <summary>
        /// 构筑物序号
        /// </summary>
        public string StructureNo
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
        /// 原始编码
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
        [JsonIgnore]
        public string DataType
        {
            get
            {
                if (!DataTypeName.IsNullOrWhiteSpace())
                {
                    switch (DataTypeName)
                    {
                        case "开关量": return "switch";
                        case "模拟量": return "analog";
                        case "累计量": return "cumulative";
                        case "固定量": return "fixed";
                        case "解析量": return "parsed";
                        default: return string.Empty;
                    }
                }
                return string.Empty;
            }
        }

        /// <summary>
        /// 是系统参数
        /// </summary>
        [JsonIgnore]
        public bool IsSystematic
        {
            get
            {
                return IsSystematicName == "是";
            }
        }

        /// <summary>
        /// 是否启用
        /// </summary>
        [JsonIgnore]
        public bool IsEnabled
        {
            get
            {
                return IsEnabledName == "是";
            }
        }

        /// <summary>
        /// 是否置顶
        /// </summary>
        [JsonIgnore]
        public bool IsTop
        {
            get
            {
                return IsTopName == "是";
            }
        }

        /// <summary>
        /// 是否列表显示
        /// </summary>
        [JsonIgnore]
        public bool? IsList
        {
            get
            {
                if (string.IsNullOrWhiteSpace(IsListName))
                {
                    return null;
                }
                return IsListName == "是";
            }
        }

        /// <summary>
        /// 是否热门
        /// </summary>
        [JsonIgnore]
        public bool? IsHot
        {
            get
            {
                if (string.IsNullOrWhiteSpace(IsHotName))
                {
                    return null;
                }
                return IsHotName == "是";
            }
        }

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
        /// 解析规则名称
        /// </summary>
        public string ParseRuleName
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

        #region 中文名称

        /// <summary>
        /// 数据类型中文名称
        /// </summary>
        [Ignore]
        public string DataTypeName
        { get; set; }

        /// <summary>
        /// 是否系统的中文名称
        /// </summary>
        [Ignore]
        public string IsSystematicName
        { get; set; }


        /// <summary>
        /// 是否启用中文名称
        /// </summary>
        [Ignore]
        public string IsEnabledName
        { get; set; }

        /// <summary>
        /// 是否置顶中文名称
        /// </summary>
        [Ignore]
        public string IsTopName
        { get; set; }

        /// <summary>
        /// 是否列表显示中文名称
        /// </summary>
        [Ignore]
        public string IsListName
        { get; set; }

        /// <summary>
        /// 是否热门中文名称
        /// </summary>
        [Ignore]
        public string IsHotName
        { get; set; }


        #endregion
    }
}
