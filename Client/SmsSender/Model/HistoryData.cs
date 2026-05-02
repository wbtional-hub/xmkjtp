using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Vibrant.InfluxDB.Client;

namespace SmsSender
{
    /// <summary>
    /// 历史记录
    /// </summary>
    public class HistoryData
    {
        [InfluxTimestamp]
        public DateTime Time
        { get; set; }

        [InfluxTag("station_id")]
        public string StationId
        { get; set; }

        [InfluxTag("parameter_id")]
        public string ParameterId
        { get; set; }

        [InfluxTag("data_type")]
        public string DataType
        { get; set; }

        [InfluxField("value")]
        public double? Value
        { get; set; }
    }

    public class CountData
    {
        [InfluxTimestamp]
        public DateTime Time
        { get; set; }

        [InfluxField("count")]
        public int Count
        { get; set; }
    }
}
