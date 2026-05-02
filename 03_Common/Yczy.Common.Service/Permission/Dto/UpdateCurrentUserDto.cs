using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新当前用户信息
    /// </summary>
    public class UpdateCurrentUserDto
    {
        [Required]
        public string RealName
        { get; set; }

        [Required]
        public string PhoneNumber
        { get; set; }

        public string Email
        { get; set; }
    }
}
