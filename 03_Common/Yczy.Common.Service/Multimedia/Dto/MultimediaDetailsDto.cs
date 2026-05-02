using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.AutoMapper;
using AutoMapper;
using Yczy.Common.Model;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 明细Dto
    /// </summary>
    [AutoMapFrom(typeof(Multimedia))]
    public class MultimediaDetailsDto
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        public long Id
        { get; set; }

        /// <summary>
        /// 数据Id
        /// </summary>
        public long? DataId
        { get; set; }

        /// <summary>
        /// 数据关键值
        /// </summary>
        public string DataKey
        { get; set; }

        /// <summary>
        /// 文件名称
        /// </summary>
        public string FileName
        { get; set; }

        /// <summary>
        /// 文件类型
        /// </summary>
        public string FileType
        { get; set; }

        /// <summary>
        /// 文件大小（带单位）
        /// </summary>
        public string FileSizeVal
        { get; set; }

        /// <summary>
        /// 文件下载地址
        /// </summary>
        public string Url
        { get; set; }

        /// <summary>
        /// 缩略图下载地址
        /// </summary>
        public string ThumbnailUrl
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int SerialNumber
        { get; set; }

        /// <summary>
        /// 创建时间
        /// </summary>
        public DateTime CreateTime
        { get; set; }
    }
}
