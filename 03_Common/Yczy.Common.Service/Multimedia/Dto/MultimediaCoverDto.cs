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
    /// 多媒体封面
    /// </summary>
    [AutoMapFrom(typeof(Multimedia))]
    public class MultimediaCoverDto
    {
        public long Id
        { get; set; }

        public string FileName
        { get; set; }

        public string FileSizeVal
        { get; set; }

        public string ThumbnailUrl
        { get; set; }
    }
}
