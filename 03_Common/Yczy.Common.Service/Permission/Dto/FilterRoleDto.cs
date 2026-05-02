using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤角色Dto
    /// </summary>
    public class FilterRoleDto : PagedAndSortedResultRequestDto
    {
        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public bool? IsDefault
        { get; set; }

        public bool? IsStatic
        { get; set; }

        public bool? IsPublic
        { get; set; }

        public long? UserId
        { get; set; }
    }
}
