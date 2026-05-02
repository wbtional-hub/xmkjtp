using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 用户站点接口
    /// </summary>
    public interface IUserAndStationAppService : IBaseAppService<UserAndStation, UserAndStationListDto, UserAndStationDetailDto, FilterUserAndStationDto, CreateUserAndStationDto, UpdateUserAndStationDto>
    {
        /// <summary>
        /// 保存
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool Save(SaveUserAndStationDto dto);
    }
}
