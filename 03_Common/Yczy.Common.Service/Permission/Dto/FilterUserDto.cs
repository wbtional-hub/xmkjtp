using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤用户Dto
    /// </summary>
    public class FilterUserDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 用户名、真实姓名
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 手机号码
        /// </summary>
        public string PhoneNumber
        { get; set; }

        /// <summary>
        /// 邮箱
        /// </summary>
        public string Email
        { get; set; }

        /// <summary>
        /// 组织Id
        /// </summary>
        public long? OrganizationId
        { get; set; }

        /// <summary>
        /// 是否锁定
        /// </summary>
        public bool? LockoutEnabled
        { get; set; }

        /// <summary>
        /// 拥有角色Id
        /// </summary>
        public long? RoleId
        { get; set; }

    }
}
