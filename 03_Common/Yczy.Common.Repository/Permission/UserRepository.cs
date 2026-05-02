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
    /// 用户仓储
    /// </summary>
    public class UserRepository : BaseRepository<User, long>, IUserRepository
    {
        public UserRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}