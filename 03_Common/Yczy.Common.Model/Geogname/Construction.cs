using System;
using System.Collections.Generic;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using FreeSql.DataAnnotations;
using Yczy.Core;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 建设或者改造信息
    /// </summary>
    [Table(Name = "Biz_Construction")]
    public class Construction : AuditedEntity<long>, ISoftDelete
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// 所属地名Id
        /// </summary>
        public long GeognameId
        { get; set; }

        /// <summary>
        /// 建设或改造日期
        /// </summary>
        public DateTime ConstructionDate
        { get; set; }

        /// <summary>
        /// 建设或改造单位
        /// </summary>
        public string ConstructionUnit
        { get; set; }

        /// <summary>
        /// 第一施工单位
        /// </summary>
        public string FirstExecutiveUnit
        { get; set; }

        /// <summary>
        /// 第二施工单位
        /// </summary>
        public string SecondExecutiveUnit
        { get; set; }

        /// <summary>
        /// 保修期开始
        /// </summary>
        public DateTime? StartWarrantyPeriod
        { get; set; }

        /// <summary>
        /// 保修期截止
        /// </summary>
        public DateTime? EndWarrantyPeriod
        { get; set; }

        /// <summary>
        /// 是否删除
        /// </summary>
        public bool IsDeleted
        { get; set; }
    }
}
