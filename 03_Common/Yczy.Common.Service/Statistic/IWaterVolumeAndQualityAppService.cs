using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{

    /// <summary>
    /// 水量和水质接口
    /// </summary>
    public interface IWaterVolumeAndQualityAppService : IBaseAppService<WaterVolumeAndQuality, WaterVolumeAndQualityListDto, WaterVolumeAndQualityDto, FilterWaterVolumeAndQualityDto, CreateWaterVolumeAndQualityDto, UpdateWaterVolumeAndQualityDto>
    {

    }
}
