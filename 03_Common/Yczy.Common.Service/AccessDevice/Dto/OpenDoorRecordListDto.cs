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
    [AutoMapFrom(typeof(OpenDoorRecord))]
    public class OpenDoorRecordListDto : EntityDto<long>
    {
        public string DataId
        { get; set; }

        public DateTime EventTime
        { get; set; }

        public int? EmpId
        { get; set; }

        public string EmpName
        { get; set; }

        public int DevId
        { get; set; }

        public string DevName
        { get; set; }

        public string EventType
        { get; set; }

        public string EventTypeName
        { get; set; }

        public string CaptureImageUrl
        { get; set; }
    }
}
