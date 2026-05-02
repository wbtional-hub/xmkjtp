using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 访客登记
    /// </summary>
    [Table(Name = "Biz_VisitorRegistration", DisableSyncStructure = true)]
    public class VisitorRegistration : Entity<long>, IHasCreationTime
    {
        public string UnitName
        { get; set; }

        public string PersonnelName
        { get; set; }

        public int PersonnelNumber
        { get; set; }

        public string Reason
        { get; set; }

        public string Telephone
        { get; set; }

        public double EntryDuration
        { get; set; }

        public DateTime CreationTime
        { get; set; }
    }
}
