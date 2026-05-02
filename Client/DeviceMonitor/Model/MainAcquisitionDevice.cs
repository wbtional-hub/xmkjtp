using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DeviceMonitor
{
    /// <summary>
    /// 采集设备
    /// </summary>
    [Serializable]
    public class MainAcquisitionDevice
    {
        // <summary>
        /// 主键Id
        /// </summary>
        public long Id
        { get; set; }

        /// <summary>
        /// 场站id
        /// </summary>
        public long StationId
        { get; set; }

        /// <summary>
        /// 位号id
        /// </summary>
        public long SensorParameterId
        { get; set; }

        /// <summary>
        /// 设备类型
        /// </summary>
        public string DeviceType
        { get; set; }

        /// <summary>
        /// 检测url
        /// </summary>
        public string DetectUrl
        { get; set; }

        /// <summary>
        /// 更新数据url
        /// </summary>
        public string UpdateDataUrl
        { get; set; }
    }
}
