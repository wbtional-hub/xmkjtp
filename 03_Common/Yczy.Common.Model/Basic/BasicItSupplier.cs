using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_BasicItSupplier", DisableSyncStructure = true)]
    public class BasicItSupplier : Entity<long>
    {
        public string Name
        { get; set; }

        public string AuthType
        { get; set; }

        public string WebScadaUrl
        { get; set; }

        public string AccessKeyId
        { get; set; }

        public string AccessKeySecret
        { get; set; }

        public string CookieName
        { get; set; }

        public int? SerialNumber
        { get; set; }
    }
}
