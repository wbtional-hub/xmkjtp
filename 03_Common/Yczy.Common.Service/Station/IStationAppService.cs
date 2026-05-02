using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 站点服务接口
    /// </summary>
    public interface IStationAppService : IBaseAppService<Station, StationListDto, StationDetailDto, FilterStationDto, CreateStationDto, UpdateStationDto>
    {

    }
}
