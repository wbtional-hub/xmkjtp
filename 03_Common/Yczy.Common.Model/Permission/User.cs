using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using FreeSql.DataAnnotations;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 用户
    /// </summary>
    [Table(Name = "Sys_User")]
    public class User : FullAuditedEntity<long>
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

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
        [Navigate(nameof(OrganizationId))]
        public Organization Organization
        { get; set; }

        /// <summary>
        /// 用户名
        /// </summary>
        public string UserName
        { get; set; }

        /// <summary>
        /// 规范化用户名
        /// </summary>
        public string NormalizedUserName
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
        /// 规范化邮箱
        /// </summary>
        public string NormalizedEmail
        { get; set; }

        /// <summary>
        /// 是否邮箱确认
        /// </summary>
        public bool EmailConfirmed
        { get; set; }

        /// <summary>
        /// 密码哈希值
        /// </summary>
        public string PasswordHash
        { get; set; }

        /// <summary>
        /// 手机号码
        /// </summary>
        public string PhoneNumber
        { get; set; }

        /// <summary>
        /// 是否手机确认
        /// </summary>
        public bool PhoneNumberConfirmed
        { get; set; }

        /// <summary>
        /// 微信OpenId
        /// </summary>
        public string WechatOpenId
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

        /// <summary>
        /// 访问失败次数
        /// </summary>
        public int AccessFailedCount
        { get; set; }
    }
}
