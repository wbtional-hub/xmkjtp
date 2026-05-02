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
    /// 地名仓储接口
    /// </summary>
    public interface IGeognameRepository : IBaseRepository<Geogname, long>, ITransientDependency
    {

    }
}
