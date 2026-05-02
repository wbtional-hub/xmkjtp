using FreeSql;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    /// 数据日志仓储
    /// </summary>
    public class DataLogRepository : BaseRepository<DataLog, long>, IDataLogRepository
    {
        public DataLogRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}