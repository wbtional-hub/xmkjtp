using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 用户列表Dto
    /// </summary>
    [AutoMapFrom(typeof(User))]
    public class UserListDto : AuditedEntityDto<long>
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
        /// 组织名称
        /// </summary>
        public string OrganizationName
        { get { return Organization?.Name; } }

        /// <summary>
        /// 所属组织
        /// </summary>
        public Organization Organization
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
        /// 锁定结束日期
        /// </summary>
        public DateTime? LockoutEnd
        { get; set; }

        /// <summary>
        /// 是否锁定
        /// </summary>
        public bool LockoutEnabled
        { get; set; }
    }
}
