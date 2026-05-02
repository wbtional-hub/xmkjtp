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
    /// 多媒体仓储接口
    /// </summary>
    public interface IMultimediaRepository : IBaseRepository<Multimedia, long>, ITransientDependency
    {
    }
}
