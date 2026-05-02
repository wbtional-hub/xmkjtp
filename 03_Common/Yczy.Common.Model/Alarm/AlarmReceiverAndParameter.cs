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
    /// 报警人和参数
    /// </summary>
    [Table(Name = "Biz_AlarmReceiverAndParameter")]
    public class AlarmReceiverAndParameter : AuditedEntity<long>
    {
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        public long AlarmReceiverId
        { get; set; }

        public long ParameterId
        { get; set; }

        public bool ReceiveLevelOneAlarm
        { get; set; }

        public bool ReceiveLevelTwoAlarm
        { get; set; }

        public bool ReceiveLevelThreeAlarm
        { get; set; }

        #region 导航属性

        [Navigate(nameof(AlarmReceiverId))]
        public AlarmReceiver Receiver
        { get; set; }

        [Navigate(nameof(ParameterId))]
        public BasicSensorParameter Parameter
        { get; set; }

        #endregion

        #region 计算属性

        /// <summary>
        /// 姓名
        /// </summary>
        [Column(IsIgnore = true)]
        public string RealName
        {
            get
            {
                if (Receiver != null)
                {
                    return Receiver.RealName;
                }
                return null;
            }
        }

        /// <summary>
        /// 站点名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                if (Parameter != null)
                {
                    return Parameter.StationName;
                }
                return null;
            }
        }

        /// <summary>
        /// 构筑物类型名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string StructureTypeName
        {
            get
            {
                if (Parameter != null)
                {
                    return Parameter.StructureTypeName;
                }
                return null;
            }
        }

        /// <summary>
        /// 注释名
        /// </summary>
        [Column(IsIgnore = true)]
        public string NoteName
        {
            get
            {
                if (Parameter != null)
                {
                    return Parameter.NoteName;
                }
                return null;
            }
        }

        #endregion
    }
}
