using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新dto
    /// </summary>
    [AutoMapTo(typeof(BasicAcquisitionDevice))]
    public class UpdateBasicAcquisitionDeviceDto : EntityDto<long>
    {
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
    }
}
