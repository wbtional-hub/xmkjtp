using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Yczy.Common.Model;
using Yczy.Core;
using AutoMapper;
using System;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 数据日志明细Dto
    /// </summary>
    [AutoMapFrom(typeof(DataLog))]
    public class DataLogDto : EntityDto<long>
    {
        /// <summary>
        /// 数据关键字
        /// </summary>
        public string DataTable
        { get; set; }

        /// <summary>
        /// 数据id
        /// </summary>
        public long DataId
        { get; set; }

        /// <summary>
        /// 数据标题
        /// </summary>
        public string DataTitle
        { get; set; }

        /// <summary>
        /// 最新的
        /// </summary>
        public bool IsLatest
        { get; set; }

        /// <summary>
        /// 操作用户id
        /// </summary>
        public long OperatorUserId
        { get; set; }

        /// <summary>
        /// 操作时间
        /// </summary>
        public DateTime OperationTime
        { get; set; }

        /// <summary>
        /// 操作类型
        /// </summary>
        public string OperationType
        { get; set; }

        /// <summary>
        /// 操作终端
        /// </summary>
        public string OperationTerminal
        { get; set; }

        /// <summary>
        /// 操作内容
        /// </summary>
        public string OperationContent
        { get; set; }

        /// <summary>
        /// Ip地址
        /// </summary>
        public string Ip
        { get; set; }
    }
}
