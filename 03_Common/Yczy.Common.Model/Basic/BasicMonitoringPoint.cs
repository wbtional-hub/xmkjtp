using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_BasicMonitoringPoint", DisableSyncStructure = true)]
    public class BasicMonitoringPoint : Entity<long>
    {
        // <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long StationId
        { get; set; }

        public string Name
        { get; set; }

        public string Code
        { get; set; }

        public string TypeName
        { get; set; }

        public string Point
        { get; set; }

        public bool IsEnabled
        { get; set; }

        public bool IsTop
        { get; set; }

        public int? SerialNumber
        { get; set; }

        [Navigate(nameof(StationId))]
        public BasicStation Station
        { get; set; }

        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                return Station?.Name;
            }
        }
    }
}
