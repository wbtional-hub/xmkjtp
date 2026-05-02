using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterReportDataDto : PagedAndSortedResultRequestDto
    {
        public long? StationId
        { get; set; }
    }
}
