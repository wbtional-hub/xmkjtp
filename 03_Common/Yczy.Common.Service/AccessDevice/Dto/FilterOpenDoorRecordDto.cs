using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterOpenDoorRecordDto : PagedAndSortedResultRequestDto
    {
        public string EmpName
        { get; set; }

        public string DevName
        { get; set; }

        public DateTime? StartTime
        { get; set; }

        public DateTime? EndTime
        { get; set; }
    }
}
