using Abp.Dependency;
using FreeSql;
using Yczy.Common.Model;

namespace Yczy.Common.Repository
{
    public interface IAlarmShieldingRepository : IBaseRepository<AlarmShielding, long>, ITransientDependency
    {
    }
}
