using Abp.Dependency;
using FreeSql;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    ///  数据日志仓储接口
    /// </summary>
    public interface IDataLogRepository : IBaseRepository<DataLog, long>, ITransientDependency
    {

    }
}