using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 获取明细Dto
    /// </summary>
    [AutoMapFrom(typeof(Geogname))]
    public class GeognameDetailsDto : AuditedEntityDto<long>
    {
        /// <summary>
        /// 标准名称
        /// </summary>
        public string StandardName
        { get; set; }

        /// <summary>
        /// 曾用名
        /// </summary>
        public string FormerName
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 少数民族语书写
        /// </summary>
        public string MinorityLanguageName
        { get; set; }

        /// <summary>
        /// 所在位置
        /// </summary>
        public string Address
        { get; set; }

        /// <summary>
        /// 路口类型
        /// </summary>
        public string IntersectionType
        { get; set; }

        /// <summary>
        /// 有学校
        /// </summary>
        public bool? ExistSchool
        { get; set; }

        /// <summary>
        /// 有商圈
        /// </summary>
        public bool? ExistBusinessDistrict
        { get; set; }

        /// <summary>
        /// 有医院
        /// </summary>
        public bool? ExistHospital
        { get; set; }

        /// <summary>
        /// 辖区大队
        /// </summary>
        public string DistrictBrigade
        { get; set; }

        /// <summary>
        /// 行政区划代码
        /// </summary>
        public string DivisionCode
        { get; set; }

        /// <summary>
        /// 区划名称
        /// </summary>
        public string DivisionName
        { get; set; }

        /// <summary>
        /// 类别代码
        /// </summary>
        public string CategoryCode
        { get; set; }

        /// <summary>
        /// 类别名称
        /// </summary>
        public string CategoryName
        { get; set; }

        /// <summary>
        /// 地名来历
        /// </summary>
        public string Origin
        { get; set; }

        /// <summary>
        /// 含义
        /// </summary>
        public string Meaning
        { get; set; }

        /// <summary>
        /// 历史沿革
        /// </summary>
        public string History
        { get; set; }

        /// <summary>
        /// 地理实体概况
        /// </summary>
        public string Overview
        { get; set; }

        /// <summary>
        /// 坐标位置
        /// </summary>
        public string LocationWkt
        { get; set; }

        /// <summary>
        /// 版本号
        /// </summary>
        public int Version
        { get; set; }

        /// <summary>
        /// 多媒体
        /// </summary>
        public List<MultimediaListDto> Attachment
        { get; set; }

        /// <summary>
        /// 地下管网图
        /// </summary>
        public List<MultimediaListDto> PipeNetworkPicture
        { get; set; }

        /// <summary>
        /// 建设或改造信息列表
        /// </summary>
        public List<ConstructionDto> ConstructionList
        { get; set; }
    }
}
