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
    [AutoMapFrom(typeof(Sensor))]
    public class QuerySensorListDto : EntityDto<long>
    {
        public string SensorName
        { get; set; }

        public string SensorCode
        { get; set; }

        public string Unit
        { get; set; }

        public double? Value
        { get; set; }

        public DateTime? Time
        { get; set; }

        public double? ReferenceUpperLimit
        { get; set; }

        public double? ReferenceLowerLimit
        { get; set; }
    }
}
