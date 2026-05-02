using Abp.Application.Services.Dto;
using Abp.AutoMapper;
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
    /// 站点列表
    /// </summary>
    [AutoMapFrom(typeof(BasicStation))]
    public class BasicStationListDto : EntityDto<long>
    {
        /// <summary>
        /// 父级设施类别Id
        /// </summary>
        public long? ParentId
        { get; set; }

        /// <summary>
        /// 编码
        /// </summary>
        public string Code
        { get; set; }

        /// <summary>
        /// 上报编码
        /// </summary>
        public string ReportedCode
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 全称
        /// </summary>
        public string FullName
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 级别
        /// </summary>
        public int LevelValue
        { get; set; }

        /// <summary>
        /// X坐标
        /// </summary>
        public double? X
        { get; set; }

        /// <summary>
        /// Y坐标
        /// </summary>
        public double? Y
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }

        /// <summary>
        /// 子节点列表
        /// </summary>
        [JsonProperty("children")]
        public List<BasicStationListDto> Children
        { get; set; }
    }
}
