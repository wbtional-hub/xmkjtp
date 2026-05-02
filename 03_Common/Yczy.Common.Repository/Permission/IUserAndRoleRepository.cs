using Abp.Dependency;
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
    /// 用户和角色关系仓储接口
    /// </summary>
    public interface IUserAndRoleRepository : IBaseRepository<UserAndRole, long>, ITransientDependency
    {

    }
}
