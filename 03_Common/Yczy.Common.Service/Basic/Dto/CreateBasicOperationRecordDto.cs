using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    [AutoMapTo(typeof(BasicOperationRecord))]
    public class CreateBasicOperationRecordDto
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

        public string CreatorRealName
        { get; set; }
    }
}
