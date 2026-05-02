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
    /// 角色列表Dto
    /// </summary>
    [AutoMapFrom(typeof(Role))]
    public class RoleListDto : EntityDto<long>
    {
        /// <summary>
        /// 是否选中
        /// </summary>
        [AutoMapper.IgnoreMap]
        public bool? Checkbox
        { get; set; }

        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public bool IsDefault
        { get; set; }

        public bool IsStatic
        { get; set; }

        public bool IsPublic
        { get; set; }
    }
}
