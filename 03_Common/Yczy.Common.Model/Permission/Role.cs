using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 角色
    /// </summary>
    [Table(Name = "Sys_Role")]
    public class Role : Entity<long>
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long? TenantId
        { get; set; }

        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public string Description
        { get; set; }

        public bool IsDefault
        { get; set; }

        public bool IsStatic
        { get; set; }

        public bool IsPublic
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }
    }
}
