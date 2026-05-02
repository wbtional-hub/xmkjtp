using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 写入数据
    /// </summary>
    public class WriteDataDto
    {
        public string Cid
        { get; set; }

        public long Id
        { get; set; }

        public string OperationCode
        { get; set; }

        public double? WriteValue
        { get; set; }
    }

    /// <summary>
    /// 操作输入dto
    /// </summary>
    public class OperationInputDto
    {
        public long? ParameterOperationId
        { get; set; }

        public string DeviceName
        { get; set; }

        public double? WriteValue
        { get; set; }

        public string Reason
        { get; set; }

        public string Password
        { get; set; }
    }

    /// <summary>
    /// 操作输入dto
    /// </summary>
    public class SimpleOperationInputDto
    {
        public long? ParameterOperationId
        { get; set; }

        public double? WriteValue
        { get; set; }
    }
}
