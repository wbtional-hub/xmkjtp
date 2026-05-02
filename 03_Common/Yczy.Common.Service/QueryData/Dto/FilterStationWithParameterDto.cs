using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 过滤带参数的场站列表
    /// </summary>
    public class FilterStationWithParameterDto
    {
        public long? ParentId
        { get; set; }

        /// <summary>
        /// 编码
        /// </summary>
        public string Code
        { get; set; }

        /// <summary>
        /// 名称
        /// </summary>
        public string Name
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }
    }
}
