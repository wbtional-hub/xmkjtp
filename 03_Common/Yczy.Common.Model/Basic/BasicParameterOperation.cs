using Abp.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FreeSql.DataAnnotations;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 参数操作
    /// </summary>
    [Table(Name = "Biz_BasicParameterOperation", DisableSyncStructure = true)]
    public class BasicParameterOperation : Entity<long>
    {
        public long ParameterId
        { get; set; }

        public string OperationCode
        { get; set; }

        public string OperationName
        { get; set; }

        public string WriteTag
        { get; set; }

        public string DataType
        { get; set; }

        public string ControlType
        { get; set; }

        public double? MinValue
        { get; set; }

        public double? MaxValue
        { get; set; }

        public double? DefaultValue
        { get; set; }

        public bool IsRequired
        { get; set; }

        public string Label
        { get; set; }

        public string Unit
        { get; set; }

        public int? SerialNumber
        { get; set; }

        #region 关联属性

        [Navigate(nameof(ParameterId))]
        public BasicSensorParameter Parameter
        { get; set; }

        #endregion

        #region 计算属性

        #endregion
    }
}
