using Abp.Application.Services.Dto;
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
    /// 角色服务
    /// </summary>
    public interface IRoleAppService : IBaseAppService<Role, RoleListDto, RoleDto, FilterRoleDto, CreateRoleDto, UpdateRoleDto>
    {
        /// <summary>
        /// 获取用户的角色列表
        /// </summary>
        /// <param name="userId">用户Id</param>
        /// <returns></returns>
        [HttpGet]
        ListResultDto<RoleListDto> GetListByUserId(long userId);

        /// <summary>
        /// 获取用户所有的角色列表
        /// </summary>
        /// <param name="userId">用户Id</param>
        /// <returns></returns>
        [HttpGet]
        List<RoleMainDto> GetAllListByUserId(long userId);
    }
}
