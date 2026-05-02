using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 更新或删除多媒体Dto
    /// </summary>
    public class UpdateOrRemoveMultimediaDto
    {
        /// <summary>
        /// 主键Id
        /// </summary>
        public long Id
        { get; set; }

        /// <summary>
        /// 序号
        /// </summary>
        public int SerialNumber
        { get; set; }

        /// <summary>
        /// 变更的状态
        /// </summary>
        public ChangingState ChangingState
        { get; set; }
    }
}
