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
    /// <summary>
    /// 
    /// </summary>
    [AutoMapFrom(typeof(BasicMonitoringPoint))]
    public class BasicMonitoringPointListDto : EntityDto<long>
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

        public bool IsEnabled
        { get; set; }

        public bool IsTop
        { get; set; }
    }
}
