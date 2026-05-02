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
    /// 角色仓储
    /// </summary>
    public class RoleRepository : BaseRepository<Role, long>, IRoleRepository
    {
        public RoleRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}