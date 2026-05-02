using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// XimoResult
    /// </summary>
    public class XimoResult
    {
        public int code
        { get; set; }

        public string msg
        { get; set; }

        public string time
        { get; set; }

        public XimoData data;
    }

    public class XimoData
    {

        public int totalCount { get; set; }

        public int currPage { get; set; }

        public int pageSize { get; set; }

        public int totalPage { get; set; }

        public int searchCount { get; set; }

        public List<XimoRecord> list { get; set; }

    }

    public class XimoRecord
    {
        public string id
        { get; set; }

        public DateTime eventTime
        { get; set; }

        public int? empId
        { get; set; }

        public string empName
        { get; set; }

        public string devName
        { get; set; }

        public string eventType
        { get; set; }

        public string eventTypeName
        { get; set; }

        public string captureImageUrl
        { get; set; }
    }
}
