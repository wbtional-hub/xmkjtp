using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_BasicParameterType", DisableSyncStructure = true)]
    public class BasicParameterType : Entity<long>
    {
        // <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// 组名
        /// </summary>
        public string GroupName
        { get; set; }

        /// <summary>
        /// 编码
        /// </summary>
        public string Code
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }
    }
}
