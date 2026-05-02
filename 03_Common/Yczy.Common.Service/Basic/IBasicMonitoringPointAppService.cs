using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 监测点
    /// </summary>
    public interface IBasicMonitoringPointAppService : IBaseAppService<BasicMonitoringPoint, BasicMonitoringPointListDto, BasicMonitoringPointDto, FilterBasicMonitoringPointDto, CreateBasicMonitoringPointDto, UpdateBasicMonitoringPointDto>
    {
    }
}
