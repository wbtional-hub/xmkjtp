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
    /// 更新
    /// </summary>
    [AutoMapTo(typeof(WaterVolumeAndQuality))]
    public class UpdateWaterVolumeAndQualityDto : EntityDto<long>
    {

        public long StationId
        { get; set; }

        public DateTime CollectedTime
        { get; set; }

        public string TimeLevel
        { get; set; }

        public double? InflowVolume
        { get; set; }

        public double? OutflowVolume
        { get; set; }

        public double? CodRemovalAmount
        { get; set; }

        public double? Nh3nRemovalAmount
        { get; set; }

        public double? TpRemovalAmount
        { get; set; }

        public double? TnRemovalAmount
        { get; set; }

        public double? SsRemovalAmount
        { get; set; }
    }
}
