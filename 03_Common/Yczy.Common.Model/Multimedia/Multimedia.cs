using FreeSql.DataAnnotations;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using Yczy.Core;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 多媒体
    /// </summary>
    [Table(Name = "Sys_Multimedia")]
    public class Multimedia
    {
        const string PLUS = "+";

        const string PLUS_CODE = "%2B";

        /// <summary>
        /// 主键Id
        /// </summary>
        [Column(IsPrimary = true, Name = "Id", DbType = "bigint", IsNullable = false)]
        public long Id
        { get; set; }

        /// <summary>
        /// 数据Id
        /// </summary>
        [Column(Name = "DataId", DbType = "bigint", IsNullable = true)]
        public long? DataId
        { get; set; }

        /// <summary>
        /// 数据关键值
        /// </summary>
        [Column(Name = "DataKey", DbType = "nvarchar(100)", IsNullable = false)]
        public string DataKey
        { get; set; }

        /// <summary>
        /// 文件名称
        /// </summary>
        [Column(Name = "FileName", DbType = "nvarchar(255)", IsNullable = false)]
        public string FileName
        { get; set; }

        /// <summary>
        /// 文件类型
        /// </summary>
        [Column(Name = "FileType", DbType = "nvarchar(20)", IsNullable = false)]
        public string FileType
        { get; set; }

        /// <summary>
        /// 文件大小
        /// </summary>
        [Column(Name = "FileSize", DbType = "bigint", IsNullable = false)]
        public long FileSize
        { get; set; }

        /// <summary>
        /// 文件大小（带单位）
        /// </summary>
        [Column(IsIgnore = true)]
        public string FileSizeVal
        {
            get
            {
                return FileHelper.CountSize(FileSize);
            }
        }

        /// <summary>
        /// 保存路径
        /// </summary>
        [Column(Name = "SavedPath", DbType = "nvarchar(255)", IsNullable = false)]
        public string SavedPath
        { get; set; }

        /// <summary>
        /// 固定路径
        /// </summary>
        [Column(Name = "FixedPath", DbType = "nvarchar(255)", IsNullable = false)]
        public string FixedPath
        { get; set; }

        /// <summary>
        /// 保存文件名称
        /// </summary>
        [Column(Name = "SavedFileName", DbType = "nvarchar(255)", IsNullable = false)]
        public string SavedFileName
        { get; set; }

        /// <summary>
        /// 保存缩略图文件名称
        /// </summary>
        [Column(Name = "SavedThumbnailFileName", DbType = "nvarchar(255)", IsNullable = false)]
        public string SavedThumbnailFileName
        { get; set; }

        /// <summary>
        /// 获取文件方法名称
        /// </summary>
        [Column(Name = "GetFileAction")]
        public string GetFileAction
        { get; set; }

        /// <summary>
        /// 文件路径
        /// </summary>
        [Column(IsIgnore = true)]
        public string FilePath
        {
            get
            {
                return Path.Combine(SavedPath, FixedPath, SavedFileName);
            }
        }

        /// <summary>
        /// 缩略图文件路径
        /// </summary>
        [Column(IsIgnore = true)]
        public string ThumbnailFilePath
        {
            get
            {
                return Path.Combine(SavedPath, FixedPath, SavedThumbnailFileName);
            }
        }



        /// <summary>
        /// 文件下载地址
        /// </summary>
        [Column(IsIgnore = true)]
        public string Url
        {
            get
            {
                return string.Format("api/File/{1}?path={0}", HttpUtility.UrlEncode(Encrypt.AesEncrypt(this.FilePath).Replace(PLUS, PLUS_CODE), Encoding.UTF8), GetFileAction);
            }
        }

        /// <summary>
        /// 缩略图下载地址
        /// </summary>
        [Column(IsIgnore = true)]
        public string ThumbnailUrl
        {
            get
            {
                return string.Format("api/File/{1}?path={0}", HttpUtility.UrlEncode(Encrypt.AesEncrypt(this.ThumbnailFilePath).Replace(PLUS, PLUS_CODE), Encoding.UTF8), GetFileAction);
            }
        }

        /// <summary>
        /// 序号
        /// </summary>
        [Column(Name = "SerialNumber", DbType = "int", IsNullable = false)]
        public int SerialNumber
        { get; set; }

        /// <summary>
        /// 创建时间
        /// </summary>
        [Column(Name = "CreateTime", DbType = "datetime", IsNullable = false)]
        public DateTime CreateTime
        { get; set; }
    }
}
