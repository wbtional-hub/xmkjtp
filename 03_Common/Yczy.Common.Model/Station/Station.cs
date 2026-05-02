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
    [Table(Name = "Biz_Station")]
    public class Station : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long DivisionId
        { get; set; }

        /// <summary>
        /// 行政区划
        /// </summary>
        [Navigate(nameof(DivisionId))]
        public virtual Division Division
        { get; set; }

        /// <summary>
        /// 行政区划名称
        /// </summary>
        [IgnoreMap]
        [Column(IsIgnore = true)]
        public string DivisionName
        {
            get
            {
                return Division?.DivisionName;
            }
        }

        public string StationName
        { get; set; }

        public string StationCode
        { get; set; }

        public double? Longitude
        { get; set; }

        public double? Latitude
        { get; set; }

        public string Address
        { get; set; }

        public string Introduction
        { get; set; }

        public string ContactOne
        { get; set; }

        public string ContactOnePhone
        { get; set; }

        public string ContactTwo
        { get; set; }

        public string ContactTwoPhone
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
        [Navigate(nameof(GroupInfo.StationId))]
        public virtual List<GroupInfo> GroupList
        { get; set; }
    }
}
