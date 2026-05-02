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
    /// 创建
    /// </summary>
    [AutoMapTo(typeof(ReportData))]
    public class CreateReportDataDto
    {
        public long DataId { get; set; }

        public string ClientCode { get; set; }

        public string TagCode { get; set; }

        public double? TagValue { get; set; }

        public string TagText { get; set; }

        public DateTime CollectionTime { get; set; }

        public DateTime CreationTime { get; set; }
    }
}
