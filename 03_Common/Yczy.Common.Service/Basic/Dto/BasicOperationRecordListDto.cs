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
    [AutoMapFrom(typeof(BasicOperationRecord))]
    public class BasicOperationRecordListDto : EntityDto<long>
    {
        public long ParameterOperationId
        { get; set; }

        public long StationId
        { get; set; }

        public string StationName
        { get; set; }

        public string DeviceName
        { get; set; }

        public string OperationName
        { get; set; }

        public string Reason
        { get; set; }

        public DateTime CreationTime
        { get; set; }

        public long? CreatorUserId
        { get; set; }

        public string CreatorRealName
        { get; set; }
    }
}
