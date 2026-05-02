using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class GetDivisionListDto : PagedAndSortedResultRequestDto
    {
        public string DivisionCode
        { get; set; }

        public string DivisionName
        { get; set; }

        public int? LevelNumber
        { get; set; }
    }
}
