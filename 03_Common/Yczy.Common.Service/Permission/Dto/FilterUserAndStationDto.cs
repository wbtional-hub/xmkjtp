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
    public class FilterUserAndStationDto : PagedAndSortedResultRequestDto
    {
        public long? UserId
        { get; set; }

        public long? StationId
        { get; set; }

        public long? GroupId
        { get; set; }
    }
}
