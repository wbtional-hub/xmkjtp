using Abp.AutoMapper;
using Abp.Runtime.Validation;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 创建用户Dto
    /// </summary>
    [AutoMapTo(typeof(User))]
    public class CreateUserDto : ICustomValidate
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
        /// 用户名
        /// </summary>
        [Required]
        [RegularExpression(@"^[a-zA-Z0-9]{5,25}$", ErrorMessage = "用户名仅含大小写字母、数字，长度为5到25个字符")]
        public string UserName
        { get; set; }

        /// <summary>
        /// 真实姓名
        /// </summary>
        [Required]
        [StringLength(5, MinimumLength = 2, ErrorMessage = "真实姓名长度为2到5个字符")]
        public string RealName
        { get; set; }

        /// <summary>
        /// 邮箱
        /// </summary>
        [Required]
        [RegularExpression(@"^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$", ErrorMessage = "邮箱地址格式错误")]
        public string Email
        { get; set; }

        /// <summary>
        /// 密码哈希值
        /// </summary>
        [Required, IgnoreMap]
        public string Password
        { get; set; }

        /// <summary>
        /// 手机号码
        /// </summary>
        [Required]
        [RegularExpression(@"^1[3456789]\d{9}$", ErrorMessage = "手机号码格式错误")]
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
        /// 添加验证结果
        /// </summary>
        /// <param name="context"></param>
        public void AddValidationErrors(CustomValidationContext context)
        {
            Regex pwdRegex = new Regex("(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z]).{8,30}");
            RSACrypt rsa = new RSACrypt();

            string pwd = rsa.Decrypt(Password);
            if (pwd == rsa.Error_Value)
            {
                context.Results.Add(new ValidationResult("密码格式错误"));
                return;
            }
            if (!pwdRegex.IsMatch(pwd))
            {
                context.Results.Add(new ValidationResult("密码格式错误"));
            }
        }

        /// <summary>
        /// 角色Id列表
        /// </summary>
        [IgnoreMap]
        public List<long> RoleIdList
        { get; set; }
    }
}
