using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Vibrant.InfluxDB.Client;

namespace DeviceMonitor
{
    /// <summary>
    /// Influxdb历史数据
    /// </summary>
    public class InfluxdbHistoryData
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

        /// <summary>
        /// 数据类型
        /// </summary>
        [InfluxTag("data_type")]
        public string DataType
        { get; set; }

        /// <summary>
        /// 数据来源
        /// </summary>
        [InfluxTag("data_source")]
        public string DataSource
        { get; set; }

        [InfluxField("value")]
        public double? Value
        { get; set; }
    }
}
