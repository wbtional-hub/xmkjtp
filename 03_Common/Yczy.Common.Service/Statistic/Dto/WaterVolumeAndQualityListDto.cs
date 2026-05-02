using Abp.Application.Services.Dto;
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
    /// 列表dto
    /// </summary>
    [AutoMapFrom(typeof(WaterVolumeAndQuality))]
    public class WaterVolumeAndQualityListDto : EntityDto<long>
    {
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
        /// 时间级别
        /// </summary>
        public string TimeLevel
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

        /// <summary>
        /// 化学需氧量去除量
        /// </summary>
        public double? CodRemovalAmount
        { get; set; }

        /// <summary>
        /// 氨氮去除量
        /// </summary>
        public double? Nh3nRemovalAmount
        { get; set; }

        /// <summary>
        /// 总磷去除量
        /// </summary>
        public double? TpRemovalAmount
        { get; set; }

        /// <summary>
        /// 总氮去除量
        /// </summary>
        public double? TnRemovalAmount
        { get; set; }

        /// <summary>
        /// 悬浮物去除量
        /// </summary>
        public double? SsRemovalAmount
        { get; set; }
    }
}
