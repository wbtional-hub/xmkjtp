using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 写入bool数据配置
    /// </summary>
    public class WriteBoolDataConfig
    {
        public long Id
        { get; set; }

        public string Name
        { get; set; }

        public bool? WriteValue
        { get; set; }

        public string TrueTag
        { get; set; }

        public string FalseTag
        { get; set; }

        public string OpeningValueTag
        { get; set; }

        public bool ResetOther
        { get; set; }

        /// <summary>
        /// 开度值
        /// </summary>
        public float? OpeningValue
        { get; set; }
    }
}
