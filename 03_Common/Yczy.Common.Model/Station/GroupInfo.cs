using Abp.Domain.Entities;
using AutoMapper;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_GroupInfo")]
    public class GroupInfo : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }


        public long StationId
        { get; set; }

        /// <summary>
        /// 站点
        /// </summary>
        [Navigate(nameof(StationId))]
        public virtual Station Station
        { get; set; }

        /// <summary>
        /// 站点名称
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                return Station?.StationName;
            }
        }

        public string GroupName
        { get; set; }

        public string GroupCode
        { get; set; }

        public string TypeCode
        { get; set; }

        public string Introduction
        { get; set; }

        public DateTime? UpdateTime
        { get; set; }

        public int? SerialNumber
        { get; set; }

        public bool IsDisplay
        { get; set; }

        /// <summary>
        /// 全部分组
        /// </summary>
        [Navigate(nameof(Sensor.GroupId))]
        public virtual List<Sensor> SensorList
        { get; set; }
    }
}
