using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 结果
    /// </summary>
    public class Result
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        public Result()
        { }

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="success">是否成功</param>
        /// <param name="message">消息</param>
        public Result(bool success, string message)
        {
            this.Success = success;
            this.Message = message;
            this.Total = -1;
            this.ErrorCode = -1;
        }

        /// <summary>
        /// 是否成功
        /// </summary>
        public bool Success
        { get; set; }

        /// <summary>
        /// 总记录数
        /// </summary>
        public long Total
        { get; set; }

        /// <summary>
        /// 标签
        /// </summary>
        public object Tag
        { get; set; }

        /// <summary>
        /// 错误代码
        /// </summary>
        public int ErrorCode
        { get; set; }

        /// <summary>
        /// 消息
        /// </summary>
        public string Message
        { get; set; }
    }

    /// <summary>
    /// 结果
    /// </summary>
    /// <typeparam name="T"></typeparam>
    public class Result<T> : Result
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="success">是否成功</param>
        /// <param name="message">消息</param>
        public Result(bool success, string message) : base(success, message)
        {

        }

        /// <summary>
        /// 数据
        /// </summary>
        public T Rows
        { get; set; }
    }
}
