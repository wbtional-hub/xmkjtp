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
    /// 报警接收人和参数管理
    /// </summary>
    public interface IAlarmReceiverAndParameterAppService : IBaseAppService<AlarmReceiverAndParameter, AlarmReceiverAndParameterListDto, AlarmReceiverAndParameterDto, FilterAlarmReceiverAndParameterDto, CreateAlarmReceiverAndParameterDto, UpdateAlarmReceiverAndParameterDto>
    {

    }
}
