using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 水质和水量
    /// </summary>
    [Table(Name = "Biz_WaterVolumeAndQuality", DisableSyncStructure = true)]
    public class WaterVolumeAndQuality : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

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

        [Navigate(nameof(StationId))]
        public BasicStation Station
        { get; set; }

        /// <summary>
        /// 站点名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                if (Station != null)
                {
                    return Station.Name;
                }
                return string.Empty;
            }
        }
    }
}
