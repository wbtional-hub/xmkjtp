using Abp.Domain.Entities;
using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    [Table(Name = "Biz_BasicAcquisitionDevice", DisableSyncStructure = true)]
    public class BasicAcquisitionDevice : Entity<long>
    {
        // <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// 场站id
        /// </summary>
        public long StationId
        { get; set; }

        /// <summary>
        /// 位号id
        /// </summary>
        public long SensorParameterId
        { get; set; }

        /// <summary>
        /// 设备名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 设备类型
        /// </summary>
        public string DeviceType
        { get; set; }

        /// <summary>
        /// IP
        /// </summary>
        public string IP
        { get; set; }

        /// <summary>
        /// 检测url
        /// </summary>
        public string DetectUrl
        { get; set; }

        /// <summary>
        /// 更新数据url
        /// </summary>
        public string UpdateDataUrl
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool IsEnabled
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int? SerialNumber
        { get; set; }

        #region 导航属性

        [Navigate(nameof(StationId))]
        public BasicStation Station
        { get; set; }

        #endregion

        #region 计算属性

        /// <summary>
        /// 站点名称
        /// </summary>
        [Column(IsIgnore = true)]
        public string StationName
        {
            get
            {
                if (Station != null)
                {
                    return $"{Station.Name}({Station.Code})";
                }
                return string.Empty;
            }
        }

        #endregion
    }
}
