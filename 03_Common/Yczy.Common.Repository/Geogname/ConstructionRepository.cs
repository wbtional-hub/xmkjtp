using FreeSql;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    /// <summary>
    /// 建设或者改造信息仓储
    /// </summary>
    public class ConstructionRepository : BaseRepository<Construction, long>, IConstructionRepository
    {
        public ConstructionRepository(IFreeSql fsql) : base(fsql, null, null)
        {

        }
    }
}
