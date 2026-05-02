using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.WebApi
{
    /// <summary>
    /// 登录结果Dto
    /// </summary>
    public class LoginResultDto
    {
        /// <summary>
        /// 用户Id
        /// </summary>
        public long UserId
        { get; set; }

        /// <summary>
        /// 用户名
        /// </summary>
        public string UserName
        { get; set; }

        /// <summary>
        /// 真实姓名
        /// </summary>
        public string RealName
        { get; set; }

        /// <summary>
        /// 头像
        /// </summary>
        public string Avatar
        { get; set; }

        /// <summary>
        /// 组织Id
        /// </summary>
        public long? OrganizationId
        { get; set; }

        /// <summary>
        /// 组织名称
        /// </summary>
        public string OrganizationName
        { get; set; }

        /// <summary>
        /// 微信OpenId
        /// </summary>
        public string WechatOpenId
        { get; set; }

        /// <summary>
        /// 角色列表
        /// </summary>
        public IList<string> RoleCodeList
        { get; set; }


    }
}
