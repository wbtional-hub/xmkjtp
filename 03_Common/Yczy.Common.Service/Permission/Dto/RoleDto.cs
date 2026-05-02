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
    /// 角色明细Dto
    /// </summary>
    [AutoMapFrom(typeof(Role))]
    public class RoleDto : EntityDto<long>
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
