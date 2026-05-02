using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Vibrant.InfluxDB.Client;

namespace Yczy.Common.Model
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

        [InfluxTag("structure_id")]
        public string StructureId
        { get; set; }

        [InfluxTag("parameter_id")]
        public string ParameterId
        { get; set; }

        [InfluxTag("data_type")]
        public string DataType
        { get; set; }

        /// <summary>
        /// 报警级别
        /// </summary>
        [InfluxTag("alarm_level")]
        public string AlarmLevel
        { get; set; }

        /// <summary>
        /// 报警类型
        /// </summary>
        [InfluxTag("alarm_type")]
        public string AlarmType
        { get; set; }

        [InfluxField("value")]
        public double? Value
        { get; set; }

        [InfluxField("text")]
        public string Text
        { get; set; }
    }

    /// <summary>
    /// 导出历史数据
    /// </summary>
    public class ExportHistoryData
    {
        [InfluxTimestamp]
        public DateTime Time
        { get; set; }


        [InfluxField("value")]
        public double? Value
        { get; set; }

        /// <summary>
        /// 最小值
        /// </summary>
        [InfluxField("min_value")]
        public double? MinValue
        { get; set; }

        /// <summary>
        /// 最大值
        /// </summary>
        [InfluxField("max_value")]
        public double? MaxValue
        { get; set; }

        /// <summary>
        /// 平均值
        /// </summary>
        [InfluxField("mean_value")]
        public double? MeanValue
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
