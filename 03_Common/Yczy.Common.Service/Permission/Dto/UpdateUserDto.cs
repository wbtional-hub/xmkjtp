using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新用户Dto
    /// </summary>
    [AutoMapTo(typeof(User))]
    public class UpdateUserDto : EntityDto<long>
    {
        /// <summary>
        /// 租户Id
        /// </summary>
        public long? TenantId
        { get; set; }

        /// <summary>
        /// 组织Id
        /// </summary>
        public long? OrganizationId
        { get; set; }

        /// <summary>
        /// 真实姓名
        /// </summary>
        public string RealName
        { get; set; }

        /// <summary>
        /// 邮箱
        /// </summary>
        public string Email
        { get; set; }

        /// <summary>
        /// 手机号码
        /// </summary>
        public string PhoneNumber
        { get; set; }

        /// <summary>
        /// 是否锁定
        /// </summary>
        public bool LockoutEnabled
        { get; set; }

        /// <summary>
        /// 锁定结束日期
        /// </summary>
        public DateTime? LockoutEnd
        { get; set; }


        /// <summary>
        /// 角色Id列表
        /// </summary>
        [IgnoreMap]
        public List<long> RoleIdList
        { get; set; }
    }
}
