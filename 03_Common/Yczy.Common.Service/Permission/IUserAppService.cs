using Abp.Application.Services;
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
    /// 用户服务接口
    /// </summary>
    public interface IUserAppService : IBaseAppService<User, UserListDto, UserDto, FilterUserDto, CreateUserDto, UpdateUserDto>
    {
        /// <summary>
        /// 获取密码
        /// </summary>
        /// <param name="tenantId"></param>
        /// <param name="id"></param>
        /// <returns></returns>
        [RemoteService(IsEnabled = false)]
        string GetPassword(long? tenantId, long id);

        /// <summary>
        /// 更新登录失败信息
        /// </summary>
        /// <param name="tenantId"></param>
        /// <param name="id"></param>
        /// <param name="accessFailedCount"></param>
        /// <param name="lockoutEnd"></param>
        /// <param name="lockoutEnabled"></param>
        [RemoteService(IsEnabled = false)]
        void UpdateAccessFailedInfo(long? tenantId, long id, int accessFailedCount, DateTime? lockoutEnd, bool? lockoutEnabled);

        /// <summary>
        /// 根据关键值查询用户
        /// </summary>
        /// <param name="key"></param>
        /// <returns></returns>
        [RemoteService(IsEnabled = false)]
        User GetByKey(string key);

        /// <summary>
        /// 检查用户名不存在
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool CheckNotExist(CheckUserNameDto dto);

        /// <summary>
        /// 变更密码
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool? ChangePassword(ChangePasswordDto dto);

        /// <summary>
        /// 锁定
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        [HttpGet]
        bool? Lockout(long id);

        /// <summary>
        /// 取消锁定
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        [HttpGet]
        bool? Unlock(long id);

        /// <summary>
        /// 获取当前登录用户
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        UserDto GetCurrentUser();

        /// <summary>
        /// 更新当前用户信息
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        bool UpdateCurrentUser(UpdateCurrentUserDto dto);

        /// <summary>
        /// 更新当前用户的微信OpenId
        /// </summary>
        /// <param name="code">微信code</param>
        /// <returns></returns>
        [HttpGet]
        bool UpdateWechatOpenId(string code);

        /// <summary>
        /// 注册用户
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        [RemoteService(IsEnabled = false)]
        bool Register(RegisterUserDto input);
    }
}
