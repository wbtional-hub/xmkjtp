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
    /// 角色仓储
    /// </summary>
    public interface IRoleRepository : IBaseRepository<Role, long>, ITransientDependency
    {
        
    }
}
