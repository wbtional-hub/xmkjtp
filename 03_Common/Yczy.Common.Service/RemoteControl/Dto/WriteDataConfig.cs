using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 写入数据配置
    /// </summary>
    public class WriteDataConfig
    {
        public long TagId
        { get; set; }

        public string TagName
        { get; set; }

        public string OperationCode
        { get; set; }

        public string OperationName
        { get; set; }

        public string WriteTag
        { get; set; }

        public string DataType
        { get; set; }

        public double? MinValue
        { get; set; }

        public double? MaxValue
        { get; set; }

        public double WriteValue
        { get; set; }
    }
}
