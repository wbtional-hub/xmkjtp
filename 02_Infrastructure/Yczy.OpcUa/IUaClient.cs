using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Dependency;

namespace Yczy.OpcUa
{
    public interface IUaClient : ISingletonDependency
    {
        void ReadData(List<MonitoringData> data, short number=0);

        bool WriteData(string tag, bool data, short number = 0);

        bool WriteData(string tag, float data, short number = 0);
    }
}
