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
    /// 创建角色Dto
    /// </summary>
    [AutoMapTo(typeof(Role))]
    public class CreateRoleDto
    {
        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public string Description
        { get; set; }

        public bool IsDefault
        { get; set; }

        public bool IsStatic
        { get; set; }

        public bool IsPublic
        { get; set; }
    }
}
