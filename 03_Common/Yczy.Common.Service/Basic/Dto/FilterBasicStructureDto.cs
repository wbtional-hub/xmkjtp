using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class FilterBasicStructureDto : PagedAndSortedResultRequestDto
    {
        public long? StationId
        { get; set; }

        public long? ItSupplierId
        { get; set; }

        public long? StructureTypeId
        { get; set; }

        public string StructureNo
        { get; set; }

        public string Name
        { get; set; }
    }
}
