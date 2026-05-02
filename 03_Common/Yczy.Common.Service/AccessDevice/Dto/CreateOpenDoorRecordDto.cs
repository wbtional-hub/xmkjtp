using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    public class CreateOpenDoorRecordDto
    {
        public string id
        { get; set; }

        public DateTime eventTime
        { get; set; }

        public int? empId
        { get; set; }

        public string empName
        { get; set; }

        public int devId
        { get; set; }

        public string devName
        { get; set; }

        public string eventType
        { get; set; }

        public string captureImageUrl
        { get; set; }
    }
}
