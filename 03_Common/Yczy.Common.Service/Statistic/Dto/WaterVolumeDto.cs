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
    /// 水量
    /// </summary>
    [AutoMapFrom(typeof(WaterVolumeAndQuality))]
    public class WaterVolumeDto
    {
        /// <summary>
        /// id
        /// </summary>
        public long Id
        { get; set; }

        /// <summary>
        /// 站点id
        /// </summary>
        public long StationId
        { get; set; }

        /// <summary>
        /// 站点名称
        /// </summary>
        public string StationName
        { get; set; }

        /// <summary>
        /// 采集时间
        /// </summary>
        public DateTime CollectedTime
        { get; set; }

        /// <summary>
        /// 进水量
        /// </summary>
        public double? InflowVolume
        { get; set; }

        /// <summary>
        /// 出水量
        /// </summary>
        public double? OutflowVolume
        { get; set; }
    }
}
