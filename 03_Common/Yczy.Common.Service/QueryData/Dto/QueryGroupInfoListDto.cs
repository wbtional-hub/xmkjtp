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
    [AutoMapFrom(typeof(GroupInfo))]
    public class QueryGroupInfoListDto : EntityDto<long>
    {
        public string GroupName
        { get; set; }

        public string GroupCode
        { get; set; }

        public DateTime? UpdateTime
        { get; set; }

        public List<QuerySensorListDto> SensorList
        { get; set; }
    }
}
