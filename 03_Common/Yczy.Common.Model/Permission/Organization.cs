using Abp.Domain.Entities.Auditing;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Core;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 组织
    /// </summary>
    [Table(Name = "Sys_Organization", DisableSyncStructure = true)]
    public class Organization : FullAuditedEntity<long>, IVersion, ITree<Organization>
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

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
        /// 类型，公司，部门，岗位，Company, Department, Position
        /// </summary>
        public string TypeValue
        { get; set; }

        /// <summary>
        /// 级别，一级，二级，...，六级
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
        [Column(IsVersion = true)]
        public int Version
        { get; set; }

        /// <summary>
        /// 父级设施类别
        /// </summary>
        [Navigate(nameof(ParentId))]
        public Organization Parent
        { get; set; }

        /// <summary>
        /// 子节点列表
        /// </summary>
        [Navigate(nameof(ParentId))]
        public List<Organization> Children
        { get; set; }
    }
}
