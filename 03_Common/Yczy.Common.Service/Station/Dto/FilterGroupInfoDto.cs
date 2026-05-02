using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterGroupInfoDto : PagedAndSortedResultRequestDto
    {
        public long? StationId
        { get; set; }

        public string GroupName
        { get; set; }

        public string GroupCode
        { get; set; }

        public string TypeCode
        { get; set; }

        public bool? IsDisplay
        { get; set; }

        public string Key
        { get; set; }

        public long? DivisionId
        { get; set; }
    }
}
