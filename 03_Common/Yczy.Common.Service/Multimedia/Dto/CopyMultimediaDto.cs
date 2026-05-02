using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 复制多媒体Dto
    /// </summary>
    public class CopyMultimediaDto
    {
        /// <summary>
        /// 数据Id
        /// </summary>
        public long DataId
        { get; set; }

        /// <summary>
        /// 旧的数据键
        /// </summary>
        public string OldDataKey
        { get; set; }

        /// <summary>
        /// 新的数据键
        /// </summary>
        public string NewDataKey
        { get; set; }
    }
}
