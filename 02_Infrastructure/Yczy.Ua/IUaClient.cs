using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Dependency;

namespace Yczy.Ua
{
    public interface IUaClient : ISingletonDependency
    {
        Task ReadData(List<MonitoringData> data, short number=0);
    }
}
