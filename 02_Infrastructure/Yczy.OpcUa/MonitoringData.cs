using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.OpcUa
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

        public long? ParseValueRuleId
        { get; set; }

        public string ValueFunctionName
        { get; set; }

        public long? ParseTextRuleId
        { get; set; }

        public string TextFunctionName
        { get; set; }

        public string[] TagList
        { get; set; }

        public object[] ValueList
        { get; set; }
    }
}
