using System;
using System.Collections.Generic;
using System.Data.SqlTypes;
using System.Dynamic;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using FreeSql.DataAnnotations;
using Microsoft.SqlServer.Types;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 地名
    /// </summary>
    [Table(Name = "Biz_Geogname")]
    public class Geogname : AuditedEntity<long>, ISoftDelete
    {
        /// <summary>
        /// 主键
        /// </summary>
        [Column(IsPrimary = true)]
        public override long Id
        { get; set; }

        /// <summary>
        /// 标准名称
        /// </summary>
        [Column(IsNullable = false)]
        public string StandardName
        { get; set; }

        /// <summary>
        /// 曾用名
        /// </summary>
        [Column(IsNullable = false)]
        public string FormerName
        { get; set; }

        /// <summary>
        /// 拼音
        /// </summary>
        [Column(IsNullable = true)]
        public string Pinyin
        { get; set; }

        /// <summary>
        /// 少数民族语书写
        /// </summary>
        [Column(IsNullable = true)]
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
        [Column(DbType = "nvarchar(12)", IsNullable = false)]
        public string DivisionCode
        { get; set; }

        /// <summary>
        /// 区划名称
        /// </summary>
        [Column(DbType = "nvarchar(200)", IsNullable = false)]
        public string DivisionName
        { get; set; }

        /// <summary>
        /// 类别代码
        /// </summary>
        [Column(DbType = "nchar(5)", IsNullable = false)]
        public string CategoryCode
        { get; set; }

        /// <summary>
        /// 类别名称
        /// </summary>
        [Column(DbType = "nvarchar(50)", IsNullable = false)]
        public string CategoryName
        { get; set; }

        /// <summary>
        /// 地名来历
        /// </summary>
        [Column(DbType = "varchar(-1)", IsNullable = true)]
        public string Origin
        { get; set; }

        /// <summary>
        /// 含义
        /// </summary>
        [Column(DbType = "varchar(-1)", IsNullable = true)]
        public string Meaning
        { get; set; }

        /// <summary>
        /// 历史沿革
        /// </summary>
        [Column(DbType = "varchar(-1)", IsNullable = true)]
        public string History
        { get; set; }

        /// <summary>
        /// 地理实体概况
        /// </summary>
        [Column(DbType = "varchar(-1)", IsNullable = true)]
        public string Overview
        { get; set; }

        /// <summary>
        /// 坐标位置
        /// </summary>
        public byte[] Location
        { get; set; }


        private bool _IsChanged = false;

        /// <summary>
        /// 坐标位置WKT
        /// </summary>
        [Column(IsIgnore = true)]
        public string LocationWkt
        {
            get
            {
                if (Location == null || Location.Length == 0)
                {
                    return null;
                }
                if (_IsChanged)
                {
                    SqlGeography geo = SqlGeography.Deserialize(new SqlBytes(Location));
                    if (geo.IsNull)
                    {
                        return null;
                    }
                    return geo.ToString();
                }
                return Encoding.UTF8.GetString(Location);
            }
            set
            {
                if (string.IsNullOrWhiteSpace(value))
                {
                    Location = null;
                    return;
                }
                SqlGeography geo = SqlGeography.STGeomFromText(new SqlChars(new SqlString(value)), 4326);
                Location = geo.Serialize().Value;
                _IsChanged = true;
            }
        }

        /// <summary>
        /// 版本号
        /// </summary>
        [Column(IsVersion = true)]
        public int Version
        { get; set; }

        /// <summary>
        /// 是否删除
        /// </summary>
        [Column(DbType = "bti", IsNullable = false)]
        public bool IsDeleted
        { get; set; }

        /// <summary>
        /// 创建时间
        /// </summary>
        [Column(CanUpdate = false)]
        public override DateTime CreationTime
        { get; set; }

        /// <summary>
        /// 创建用户Id
        /// </summary>
        [Column(CanUpdate = false)]
        public override long? CreatorUserId
        { get; set; }

        /// <summary>
        /// 多媒体列表
        /// </summary>
        [Navigate(nameof(Yczy.Common.Model.Multimedia.DataId))]
        public virtual List<Multimedia> MultimediaList
        { get; set; }


        /// <summary>
        /// 多媒体
        /// </summary>
        [Column(IsIgnore = true)]
        public List<Multimedia> Attachment
        {
            get
            {
                if (MultimediaList != null)
                {
                    return MultimediaList.Where(x => x.DataKey.Equals("Geogname.Attachment")).ToList();
                }
                return new List<Multimedia>();
            }
        }

        /// <summary>
        /// 地下管网图
        /// </summary>
        [Column(IsIgnore = true)]
        public List<Multimedia> PipeNetworkPicture
        {
            get
            {
                if (MultimediaList != null)
                {
                    return MultimediaList.Where(x => x.DataKey.Equals("Geogname.Picture")).ToList();
                }
                return new List<Multimedia>();
            }
        }

        /// <summary>
        /// 建设改造信息列表0
        /// </summary>
        [Navigate(nameof(Yczy.Common.Model.Construction.GeognameId))]
        public List<Construction> ConstructionList
        { get; set; }
    }
}
