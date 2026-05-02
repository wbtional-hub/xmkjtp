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
    [AutoMapTo(typeof(BasicMonitoringPoint))]
    public class UpdateBasicMonitoringPointDto : EntityDto<long>
    {
        public long StationId
        { get; set; }

        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public string TypeName
        { get; set; }

        public string Point
        { get; set; }

        public bool IsEnabled
        { get; set; }

        public bool IsTop
        { get; set; }

        public int? SerialNumber
        { get; set; }
    }
}
