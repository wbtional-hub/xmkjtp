using Abp.Extensions;
using Abp.Runtime.Validation;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 验证码Dto类
    /// </summary>
    public abstract class VerificationCodeDto : ICustomValidate
    {
        /// <summary>
        /// 验证码
        /// </summary>
        [Required]
        [StringLength(4)]
        [IgnoreMap]
        public virtual string VerificationCode
        { get; set; }

        /// <summary>
        /// 添加验证结果
        /// </summary>
        /// <param name="context"></param>
        public virtual void AddValidationErrors(CustomValidationContext context)
        {
            var cookies = HttpContext.Current.Request.Cookies;
            if (cookies == null || !cookies.AllKeys.Contains("_c"))
            {
                context.Results.Add(new ValidationResult("验证码不能为空"));
                return;
            }
            string captcha = cookies["_c"].Value;
            if (VerificationCode.IsNullOrWhiteSpace() || captcha.IsNullOrWhiteSpace())
            {
                context.Results.Add(new ValidationResult("验证码不能为空"));
                return;
            }
            captcha = Encrypt.AesDecrypt(captcha);
            var index = captcha.IndexOf(",");
            captcha = captcha.Substring(0, index);
            if (VerificationCode.ToLower() != captcha.ToLower())
            {
                context.Results.Add(new ValidationResult("验证码不正确"));
                return;
            }
        }
    }
}
