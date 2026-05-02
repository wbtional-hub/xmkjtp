using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 传感器服务接口
    /// </summary>
    public interface ISensorAppService : IBaseAppService<Sensor, SensorListDto, SensorDetailDto, FilterSensorDto, CreateSensorDto, UpdateSensorDto>
    {

    }
}
