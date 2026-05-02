using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.AutoMapper;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 创建多媒体Dto
    /// </summary>
    [AutoMapTo(typeof(Multimedia))]
    public class CreateMultimediaDto
    {
        /// <summary>
        /// 设备编码
        /// </summary>
        public long? ForeignId
        { get; set; }

        /// <summary>
        /// 文件名称
        /// </summary>
        public string FileName
        { get; set; }

        /// <summary>
        /// 文件大小
        /// </summary>
        public long Filesize
        { get; set; }
    }
}
