using Abp.Dependency;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警屏蔽管理
    /// </summary>
    public interface IAlarmShieldingAppService : IBaseAppService<AlarmShielding, AlarmShieldingListDto, AlarmShieldingDetailDto, FilterAlarmShieldingDto, CreateAlarmShieldingDto, UpdateAlarmShieldingDto>
    {
    }
}
