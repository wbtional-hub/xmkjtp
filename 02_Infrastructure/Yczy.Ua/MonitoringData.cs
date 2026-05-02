using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Ua
{
    /// <summary>
    /// 监测数据
    /// </summary>
    [Serializable]
    public class MonitoringData
    {
        public long Id
        { get; set; }

        public long StationId
        { get; set; }

        public string Code
        { get; set; }

        public double? Value
        { get; set; }

        public DateTime? Time
        { get; set; }

        public string DataType
        { get; set; }

        public long? ParseRuleId
        { get; set; }

        public string FunctionName
        { get; set; }

        public string[] TagList
        { get; set; }

        public object[] ValueList
        { get; set; }
    }
}
