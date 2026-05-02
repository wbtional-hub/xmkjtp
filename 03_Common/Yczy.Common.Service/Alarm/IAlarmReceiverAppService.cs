using Abp.Application.Services;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警接收人管理
    /// </summary>
    public interface IAlarmReceiverAppService : IBaseAppService<AlarmReceiver, AlarmReceiverListDto, AlarmReceiverDto, FilterAlarmReceiverDto, CreateAlarmReceiverDto, UpdateAlarmReceiverDto>
    {

    }
}
