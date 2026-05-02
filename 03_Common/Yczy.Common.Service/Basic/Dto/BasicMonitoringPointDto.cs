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
    [AutoMapFrom(typeof(BasicMonitoringPoint))]
    public class BasicMonitoringPointDto : EntityDto<long>
    {
        public long StationId
        { get; set; }

        public string StationName
        { get; set; }

        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public string TypeName
        { get; set; }

        public string Point
        { get; set; }

        public int? SerialNumber
        { get; set; }
    }
}
