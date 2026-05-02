using Abp.Application.Services;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 统计
    /// </summary>
    public interface IStatisticAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 查询水量和水质
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<WaterVolumeAndQualityDto> GetWaterVolumeAndQualityList(FilterWaterVolumeAndQualityDto dto);

        /// <summary>
        /// 查询一天水量
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        OneDayVolumeDto GetOneDayVolume(FilterOneDayVolumeDto dto);

        /// <summary>
        /// 查询所有厂一天水量
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        List<WaterVolumeDto> GetOneDayVolumeOfAllStation(FilterOneDayVolumeOfAllStationDto dto);
    }
}
