using FreeSql;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public class AlarmShieldingRepository : BaseRepository<AlarmShielding, long>, IAlarmShieldingRepository
    {
        public AlarmShieldingRepository(IFreeSql fsql) : base(fsql, null, null)
        {
        }
    }
}
