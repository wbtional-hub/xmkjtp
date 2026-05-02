using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Core;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 构筑物
    /// </summary>
    [Table(Name = "Biz_BasicStructure", DisableSyncStructure = true)]
    public class BasicStructure : Entity<long>, ITree<BasicStructure>
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// 父级设施类别Id
        /// </summary>
        public long? ParentId
        { get; set; }

        public long StationId
        { get; set; }

        public long ItSupplierId
        { get; set; }

        public long StructureTypeId
        { get; set; }

        public string StructureNo
        { get; set; }

        public string StructureImage
        { get; set; }

        public string Name
        { get; set; }

        public string FullName
        { get; set; }

        public string WebScadaId
        { get; set; }

        public string OtherId
        { get; set; }

        public int? SerialNumber
        { get; set; }

        /// <summary>
        /// 子节点列表
        /// </summary>
        [Navigate(nameof(ParentId))]
        public List<BasicStructure> Children
        { get; set; }

        [Navigate(nameof(ItSupplierId))]
        public BasicItSupplier ItSupplier
        { get; set; }

        [Column(IsIgnore = true)]
        public string AuthType
        { 
            get { return ItSupplier?.AuthType; } 
        }

        [Column(IsIgnore = true)]
        public string WebScadaUrl
        {
            get { return ItSupplier?.WebScadaUrl; }
        }

        [Column(IsIgnore = true)]
        public string CookieName
        {
            get { return ItSupplier?.CookieName; }
        }
    }
}
