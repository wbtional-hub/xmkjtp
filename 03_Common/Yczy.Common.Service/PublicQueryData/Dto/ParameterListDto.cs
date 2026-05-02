using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Abp.Extensions;
using AutoMapper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 参数列表
    /// </summary>
    [AutoMapFrom(typeof(BasicSensorParameter))]
    public class ParameterListDto : EntityDto<long>
    {
        private const char ZERO = '0';

        /// <summary>
        /// 场站id
        /// </summary>
        public long StationId
        { get; set; }

        #region 元数据，不序列化

        /// <summary>
        /// 构筑物类型名称
        /// </summary>
        [JsonIgnore]
        public string StructureTypeName
        { get; set; }

        /// <summary>
        /// 构筑物序号
        /// </summary>
        [JsonIgnore]
        public string StructureNo
        { get; set; }

        /// <summary>
        /// 设备类型名称
        /// </summary>
        [JsonIgnore]
        public string DeviceTypeName
        { get; set; }

        /// <summary>
        /// 设备序号
        /// </summary>
        [JsonIgnore]
        public string DeviceNo
        { get; set; }

        /// <summary>
        /// 参数类型名称
        /// </summary>
        [JsonIgnore]
        public string ParameterTypeName
        { get; set; }

        /// <summary>
        /// 注释名
        /// </summary>
        [JsonIgnore]
        public string NoteName
        { get; set; }

        #endregion

        /// <summary>
        /// 构筑物名称
        /// </summary>
        [IgnoreMap]
        public string StructureName
        {
            get { return $"{Porcess(StructureTypeName)}{StructureNo.TrimStart(ZERO)}"; }
        }

        /// <summary>
        /// 设备名称
        /// </summary>
        [IgnoreMap]
        public string DeviceName
        {
            get { return $"{Porcess(DeviceTypeName)}{DeviceNo.TrimStart(ZERO)}"; }
        }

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
        /// 名称
        /// </summary>
        [IgnoreMap]
        public string Name
        {
            get { return NoteName.IsNullOrWhiteSpace() ? ParameterTypeName : NoteName; }
        }

        /// <summary>
        /// 时间
        /// </summary>
        [IgnoreMap]
        public DateTime? Time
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
        /// 单位
        /// </summary>
        public string Unit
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

        private string Porcess(string content)
        {
            return Regex.Replace(content, @"\(.*\)", string.Empty);
        }
    }
}
