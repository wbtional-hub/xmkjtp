using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤Dto
    /// </summary>
    public class FilterStationDto : PagedAndSortedResultRequestDto
    {
        public string Key
        { get; set; }

        public string DivisionCode
        { get; set; }

        public string StationName
        { get; set; }

        public string StationCode
        { get; set; }

        public bool? IsDisplay
        { get; set; }
    }
}
