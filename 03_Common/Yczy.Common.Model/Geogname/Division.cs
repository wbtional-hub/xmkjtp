using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;
using FreeSql.DataAnnotations;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 行政区划
    /// </summary>
    [Table(Name = "Biz_Division")]
    public class Division : Entity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public string DivisionCode
        { get; set; }

        public string DivisionName
        { get; set; }

        public string DivisionFullName
        { get; set; }

        public string ParentDivisionCode
        { get; set; }

        public int LevelNumber
        { get; set; }

        public string Station
        { get; set; }
    }
}
