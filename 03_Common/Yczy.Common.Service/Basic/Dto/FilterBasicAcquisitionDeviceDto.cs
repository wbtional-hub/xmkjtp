using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤dto
    /// </summary>
    public class FilterBasicAcquisitionDeviceDto : PagedAndSortedResultRequestDto
    {
        /// <summary>
        /// 关键字
        /// </summary>
        public string Key
        { get; set; }

        /// <summary>
        /// 设备类型
        /// </summary>
        public string DeviceType
        { get; set; }

        /// <summary>
        /// 是否启用
        /// </summary>
        public bool? IsEnabled
        { get; set; }
    }
}
