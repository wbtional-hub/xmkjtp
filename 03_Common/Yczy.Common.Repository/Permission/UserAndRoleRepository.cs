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
    /// 用户和角色关系仓储
    /// </summary>
    public class UserAndRoleRepository : BaseRepository<UserAndRole, long>, IUserAndRoleRepository
    {
        public UserAndRoleRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}