using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    [AutoMapTo(typeof(ReportData))]
    public class UpdateReportDataDto : EntityDto<long>
    {
        public long? StationId { get; set; }

        public long? ParameterId { get; set; }

        public long DataId { get; set; }

        public string ClientCode { get; set; }

        public string TagCode { get; set; }

        public string TagValue { get; set; }

        public string TagText { get; set; }

        public DateTime CollectionTime { get; set; }

        public DateTime CreationTime { get; set; }
    }
}
