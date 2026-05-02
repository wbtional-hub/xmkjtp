using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 读取数据Dto
    /// </summary>
    public class ReadDataDto
    {
        public DateTime? Time
        { get; set; }


        public long StationId
        { get; set; }


        public long Id
        { get; set; }


        public double? Value
        { get; set; }

        public string Text
        { get; set; }

        public string DataType
        { get; set; }
    }
}
