using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 访客
    /// </summary>
    public class FilterVisitorRegistrationDto : PagedAndSortedResultRequestDto
    {
        public string UnitName
        { get; set; }

        public string PersonnelName
        { get; set; }

        public string Reason
        { get; set; }

        public string Telephone
        { get; set; }

        public DateTime? StartTime
        { get; set; }

        public DateTime? EndTime
        { get; set; }
    }
}
