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
    /// 用户和角色
    /// </summary>
    [Table(Name = "Sys_UserAndRole")]
    public class UserAndRole : Entity<long>
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// UserId
        /// </summary>
        public long UserId
        { get; set; }

        /// <summary>
        /// RoleId
        /// </summary>
        public long RoleId
        { get; set; }

        /// <summary>
        /// 租户Id
        /// </summary>
        public long? TenantId
        { get; set; }
    }
}
