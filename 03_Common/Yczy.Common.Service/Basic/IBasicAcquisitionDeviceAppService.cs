using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 采集设备服务接口
    /// </summary>
    public interface IBasicAcquisitionDeviceAppService : IBaseAppService<BasicAcquisitionDevice, BasicAcquisitionDeviceListDto, BasicAcquisitionDeviceDto, FilterBasicAcquisitionDeviceDto, CreateBasicAcquisitionDeviceDto, UpdateBasicAcquisitionDeviceDto>
    {
    }
}
