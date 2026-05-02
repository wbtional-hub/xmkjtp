using Abp.Dependency;
using FreeSql;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    ///  建设或者改造信息仓储接口
    /// </summary>
    public interface IConstructionRepository : IBaseRepository<Construction, long>, ITransientDependency
    {

    }
}
