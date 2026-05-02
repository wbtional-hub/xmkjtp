using Abp.Application.Services.Dto;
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
    /// 更新dto
    /// </summary>
    [AutoMapTo(typeof(BasicParameterOperation))]
    public class UpdateBasicParameterOperationDto : EntityDto<long>
    {
        public long ParameterId
        { get; set; }

        public string OperationCode
        { get; set; }

        public string OperationName
        { get; set; }

        public string WriteTag
        { get; set; }

        public string DataType
        { get; set; }

        public string ControlType
        { get; set; }

        public double? MinValue
        { get; set; }

        public double? MaxValue
        { get; set; }

        public double? DefaultValue
        { get; set; }

        public bool IsRequired
        { get; set; }

        public string Label
        { get; set; }

        public string Unit
        { get; set; }

        public int? SerialNumber
        { get; set; }
    }
}
