using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Newtonsoft.Json;
using System.Collections.Generic;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 组织列表Dto
    /// </summary>
    [AutoMapFrom(typeof(Organization))]
    public class OrganizationListDto : AuditedEntityDto<long>, IAuditedRealName
    {

        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 类型
        /// </summary>
        public string TypeValue
        { get; set; }

        /// <summary>
        /// 级别
        /// </summary>
        public int? LevelValue
        { get; set; }

        /// <summary>
        /// 特征
        /// </summary>
        public string Feature
        { get; set; }

        /// <summary>
        /// 创建人真实姓名
        /// </summary>
        public string CreatorRealName
        { get; set; }

        /// <summary>
        /// 最近修改人真实姓名
        /// </summary>
        public string LastModifierRealName
        { get; set; }

        /// <summary>
        /// 子节点列表
        /// </summary>
        [JsonProperty("children")]
        public List<OrganizationListDto> Children
        { get; set; }
    }
}