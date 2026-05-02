using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤dto
    /// </summary>
    public class FilterBasicParameterOperationDto : PagedAndSortedResultRequestDto
    {
        public long? ParameterId
        { get; set; }
    }
}
