using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using AutoMapper;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 组织明细Dto
    /// </summary>
    [AutoMapFrom(typeof(Organization))]
    public class OrganizationDto : AuditedEntityDto<long>, IVersion, IAuditedRealName
    {
        /// <summary>
        /// 父级设施类别Id
        /// </summary>
        public long? ParentId
        { get; set; }

        /// <summary>
        /// 父级节点名称
        /// </summary>
        [IgnoreMap]
        public string ParentName
        {
            get
            {
                return Parent?.Name;
            }
        }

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
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }

        /// <summary>
        /// 描述
        /// </summary>
        public string Description
        { get; set; }

        /// <summary>
        /// 版本号
        /// </summary>
        public int Version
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
        /// 父级设施类别
        /// </summary>
        public OrganizationDto Parent
        { get; set; }
    }
}