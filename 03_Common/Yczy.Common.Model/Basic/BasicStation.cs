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
    [Table(Name = "Biz_BasicStation", DisableSyncStructure = true)]
    public class BasicStation : Entity<long>, ITree<BasicStation>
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

        /// <summary>
        /// 编码
        /// </summary>
        public string Code
        { get; set; }

        /// <summary>
        /// 上报编码
        /// </summary>
        public string ReportedCode
        { get; set; }

        /// <summary>
        /// Scada编码
        /// </summary>
        public string ScadaCode
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 全称
        /// </summary>
        public string FullName
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 级别
        /// </summary>
        public int LevelValue
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool IsEnabled
        { get; set; }

        /// <summary>
        /// 是否置顶
        /// </summary>
        public bool IsTop
        { get; set; }

        /// <summary>
        /// X坐标
        /// </summary>
        public double? X
        { get; set; }

        /// <summary>
        /// Y坐标
        /// </summary>
        public double? Y
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }

        /// <summary>
        /// 子节点列表
        /// </summary>
        [Navigate(nameof(ParentId))]
        public virtual List<BasicStation> Children
        { get; set; }

        /// <summary>
        /// 场站位号列表
        /// </summary>
        [Navigate(nameof(BasicSensorParameter.StationId))]
        public virtual List<BasicSensorParameter> ParameterList
        { get; set; }
    }
}
