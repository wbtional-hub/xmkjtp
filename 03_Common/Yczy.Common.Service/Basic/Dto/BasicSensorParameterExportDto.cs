using Abp.AutoMapper;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 导出dto
    /// </summary>
    [AutoMapFrom(typeof(BasicSensorParameterListDto))]
    public class BasicSensorParameterExportDto
    {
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
        /// 构筑物序号
        /// </summary>
        public string StructureNo
        { get; set; }

        /// <summary>
        /// 设备类型名称
        /// </summary>
        public string DeviceTypeName
        { get; set; }

        /// <summary>
        /// 设备序号
        /// </summary>
        public string DeviceNo
        { get; set; }

        /// <summary>
        /// 参数类型名称
        /// </summary>
        public string ParameterTypeName
        { get; set; }

        /// <summary>
        /// 注释名
        /// </summary>
        public string NoteName
        { get; set; }

        /// <summary>
        /// 格式化标准编码
        /// </summary>
        [IgnoreMap]
        public string FormatStandardCode
        {
            get
            {
                if (string.IsNullOrWhiteSpace(StandardCode))
                {
                    return string.Empty;
                }
                if (StandardCode.Length < 21)
                {
                    return StandardCode;
                }
                return $"{StandardCode.Substring(0, 6)}-{StandardCode.Substring(6, 2)}:{StandardCode.Substring(8, 5)}-{StandardCode.Substring(13, 3)}:{StandardCode.Substring(16, 2)}-{StandardCode.Substring(18)}";
            }
        }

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
        /// 数据类型名称
        /// </summary>
        public string DataTypeName
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }
    }
}
