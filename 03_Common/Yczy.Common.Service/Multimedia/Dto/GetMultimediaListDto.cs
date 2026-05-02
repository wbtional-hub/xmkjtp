using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.AutoMapper;
using AutoMapper;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 获取多媒体列表Dto
    /// </summary>
    [AutoMapFrom(typeof(Multimedia))]
    public class MultimediaListDto
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        public long Id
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


        private ChangingState _changingState = ChangingState.Normal;

        /// <summary>
        /// 变化的状态
        /// </summary>
        [IgnoreMap]
        public ChangingState ChangingState
        {
            get { return _changingState; }
            set { _changingState = value; }
        }
    }
}
