using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;
using FreeSql.DataAnnotations;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 角色和权限关系
    /// </summary>
    public class RoleAndPermission : Entity<long>
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// RoleId
        /// </summary>
        public long RoleId
        { get; set; }

        /// <summary>
        /// 权限代码
        /// </summary>
        public string PermissionCode
        { get; set; }
    }
}
