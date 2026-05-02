using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Dependency;
using FreeSql;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    /// 角色和权限关系仓储接口
    /// </summary>
    public interface IRoleAndPermissionRepository : IBaseRepository<RoleAndPermission, long>, ITransientDependency
    {

    }
}
