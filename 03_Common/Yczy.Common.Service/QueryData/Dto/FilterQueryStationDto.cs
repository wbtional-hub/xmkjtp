using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterQueryStationDto : PagedAndSortedResultRequestDto
    {
        public string DivisionCode
        { get; set; }

        public string StationName
        { get; set; }

        public string StationCode
        { get; set; }
    }
}
