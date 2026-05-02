using Abp.Runtime.Validation;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 修改密码Dto
    /// </summary>
    public class ChangePasswordDto : ICustomValidate
    {
        [Required]
        public long Id
        { get; set; }

        [Required]
        public string OldPassword
        { get; set; }

        [Required]
        public string NewPassword
        { get; set; }

        /// <summary>
        /// 添加验证结果
        /// </summary>
        /// <param name="context"></param>
        public void AddValidationErrors(CustomValidationContext context)
        {
            Regex pwdRegex = new Regex("(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z]).{8,30}");
            RSACrypt rsa = new RSACrypt();

            string oldPassword = rsa.Decrypt(OldPassword);
            if (oldPassword == rsa.Error_Value)
            {
                context.Results.Add(new ValidationResult("旧密码格式错误"));
                return;
            }
            //if (!pwdRegex.IsMatch(oldPassword))
            //{
            //    context.Results.Add(new ValidationResult("旧密码格式错误"));
            //}

            string newPassword = rsa.Decrypt(NewPassword);
            if (newPassword == rsa.Error_Value)
            {
                context.Results.Add(new ValidationResult("新密码格式错误"));
                return;
            }
            if (!pwdRegex.IsMatch(newPassword))
            {
                context.Results.Add(new ValidationResult("新密码格式错误"));
            }
        }
    }
}
