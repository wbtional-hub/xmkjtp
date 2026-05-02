using Abp.AutoMapper;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 创建组织Dto
    /// </summary>
    [AutoMapTo(typeof(Organization))]
    public class CreateOrganizationDto
    {
        /// <summary>
        /// 父级设施类别Id
        /// </summary>
        public long? ParentId
        { get; set; }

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
    }
}