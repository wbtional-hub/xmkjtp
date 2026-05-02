using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    /// 角色和权限关系仓储
    /// </summary>
    public class RoleAndPermissionRepository : BaseRepository<RoleAndPermission, long>, IRoleAndPermissionRepository
    {
        public RoleAndPermissionRepository(IFreeSql fsql) : base(fsql, null, null)
        {
            
        }
    }
}