using Abp.Dependency;
using Abp.Web.Models;
using Abp.WebApi.Controllers;
using System;
using System.ComponentModel.DataAnnotations;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using System.Web;
using System.Web.Http;
using Yczy.Common.Model;
using Yczy.Common.Service;
using Yczy.Core;

namespace Yczy.Common.WebApi
{
    /// <summary>
    /// 文件控制器 
    /// </summary>
    public class FileController : AbpApiController
    {
        private readonly IMultimediaAppService _multimediaAppService;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="multimediaAppSerivce"></param>
        public FileController(IMultimediaAppService multimediaAppSerivce)
        {
            _multimediaAppService = multimediaAppSerivce;
        }

        /// <summary>
        /// 上传文件
        /// </summary>
        /// <returns></returns>
        [HttpPost]
        public async Task<AjaxResponse<MultimediaDetailsDto>> PostFile(string getFileAction = "GetFile")
        {
            if (!Request.Content.IsMimeMultipartContent())
            {
                throw new HttpResponseException(HttpStatusCode.UnsupportedMediaType);
            }

            DateTime now = DateTime.Now;
            string savedPath = Path.Combine("App_Data\\Upload");
            string fixedPath = Path.Combine(DateTime.Now.ToString("yyyy"), DateTime.Now.ToString("MMdd"));
            string root = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, savedPath, fixedPath);
            if (!Directory.Exists(root))
            {
                Directory.CreateDirectory(root);
            }
            var provider = new CustomMultipartFormDataStreamProvider(root);
            ISnowflakeId _snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();
            try
            {
                await Request.Content.ReadAsMultipartAsync(provider);
                MultipartFileData fileData = provider.FileData.First();
                string dataKey = provider.FormData.AllKeys.Contains("DataKey") ? provider.FormData["DataKey"] : string.Empty;
                int serialNumber = 0;
                if (provider.FormData.AllKeys.Contains("SerialNumber"))
                {
                    int.TryParse(provider.FormData["SerialNumber"], out serialNumber);
                }
                string realFileName = fileData.Headers.ContentDisposition.FileName.Trim('"');
                string fileExtension = Path.GetExtension(realFileName);
                string savedThumbnailFileName = string.Concat(_snowflakeId.NewId().ToString(), ".png");
                string thumbnailFileName = Path.Combine(Path.GetDirectoryName(fileData.LocalFileName), savedThumbnailFileName);
                ThumbnailHelper.MakeThumbnail(fileData.LocalFileName, thumbnailFileName);

                Multimedia multimedia = new Multimedia();
                multimedia.Id = _snowflakeId.NewId();
                multimedia.DataId = null;
                multimedia.DataKey = dataKey;
                multimedia.FileName = realFileName;
                multimedia.FileType = fileExtension;
                multimedia.FileSize = new FileInfo(fileData.LocalFileName).Length;
                multimedia.SavedPath = savedPath;
                multimedia.FixedPath = fixedPath;
                multimedia.SavedFileName = Path.GetFileName(fileData.LocalFileName);
                multimedia.SavedThumbnailFileName = savedThumbnailFileName;
                multimedia.GetFileAction = getFileAction;
                multimedia.CreateTime = now;
                multimedia.SerialNumber = serialNumber;
                _multimediaAppService.Create(multimedia);
                return new AjaxResponse<MultimediaDetailsDto>(true) { Result = ObjectMapper.Map<MultimediaDetailsDto>(multimedia) };
            }
            catch (Exception ex)
            {
                return new AjaxResponse<MultimediaDetailsDto>(false) { Error = new ErrorInfo(ex.Message) };
            }
        }

        /// <summary>
        /// 加载文件
        /// </summary>
        /// <param name="path">文件路径</param>
        /// <returns></returns>
        [HttpGet]
        public HttpResponseMessage GetFile([Required] string path)
        {
            return GetFile(path, string.Empty);
        }

        /// <summary>
        /// 下载文件
        /// </summary>
        /// <param name="path">文件路径</param>
        /// <param name="filename">文件名</param>
        /// <returns></returns>
        [HttpGet]
        public HttpResponseMessage GetFile([Required] string path, [Required] string filename)
        {
            HttpResponseMessage result;
            if (string.IsNullOrWhiteSpace(path))
            {
                result = new HttpResponseMessage(HttpStatusCode.BadRequest);
                return result;
            }
            path = HttpUtility.UrlDecode(path);
            try
            {
                path = Encrypt.AesDecrypt(path);
            }
            catch
            {
                result = new HttpResponseMessage(HttpStatusCode.BadRequest);
                return result;
            }
            string extension = Path.GetExtension(path);
            path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, path);
            if (File.Exists(path))
            {
                FileStream fs = new FileStream(path, FileMode.Open, FileAccess.Read);
                result = new HttpResponseMessage(HttpStatusCode.OK);
                result.Content = new StreamContent(fs);

                if (!string.IsNullOrWhiteSpace(filename))
                {
                    result.Content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/octet-stream");
                    filename = HttpUtility.UrlEncode(filename);
                    result.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
                    {
                        FileName = filename
                    };
                    result.Headers.Add("Access-Control-Expose-Headers", "FileName");
                    result.Headers.Add("FileName", filename);
                }
                else
                {
                    string mediaType;
                    switch (extension)
                    {
                        case ".pdf": mediaType = "application/pdf"; break;
                        case ".mp3": mediaType = "audio/mpeg"; break;
                        case ".mp4": mediaType = "video/mp4"; break;
                        case ".flv": mediaType = "video/x-flv"; break;
                        case ".jpg":
                        case ".jpeg": mediaType = "image/jpeg"; break;
                        case ".png": mediaType = "image/png"; break;
                        case ".gif": mediaType = "image/gif"; break;
                        case ".bmp": mediaType = "image/bmp"; break;
                        default: mediaType = "application/octet-stream"; break;
                    }
                    result.Content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(mediaType);
                }
            }
            else
            {
                result = new HttpResponseMessage(HttpStatusCode.NotFound);
            }
            return result;
        }

        /// <summary>
        /// 删除文件
        /// </summary>
        /// <param name="id">主键id</param>
        /// <returns></returns>
        [HttpGet]
        public AjaxResponse<bool> DeleteFile(long id)
        {
            return new AjaxResponse<bool>(true) { Result = _multimediaAppService.Delete(id) };
        }

        /// <summary>
        /// 公众版的上传文件
        /// </summary>
        /// <returns></returns>
        [HttpPost]
        public async Task<AjaxResponse<MultimediaDetailsDto>> PublicPostFile()
        {
            return await PostFile("PublicGetFile");
        }

        /// <summary>
        /// 公众版的加载文件
        /// </summary>
        /// <param name="path"></param>
        /// <returns></returns>
        [HttpGet]
        public HttpResponseMessage PublicGetFile([Required] string path)
        {
            return GetFile(path);
        }

        /// <summary>
        /// 公众版的下载文件
        /// </summary>
        /// <param name="path"></param>
        /// <param name="filename"></param>
        /// <returns></returns>
        [HttpGet]
        public HttpResponseMessage PublicGetFile([Required] string path, [Required] string filename)
        {
            return GetFile(path, filename);
        }

        /// <summary>
        /// 公众版的删除文件
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        [HttpGet]
        public AjaxResponse<bool> PublicDeleteFile(long id)
        {
            return DeleteFile(id);
        }
    }

    /// <summary>
    /// FormDataStreamProvider
    /// </summary>
    public class CustomMultipartFormDataStreamProvider : MultipartFormDataStreamProvider
    {
        private static readonly ISnowflakeId _snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="path"></param>
        public CustomMultipartFormDataStreamProvider(string path) : base(path) { }

        /// <summary>
        /// 获取本地文件名
        /// </summary>
        /// <param name="headers">请求头</param>
        /// <returns></returns>
        public override string GetLocalFileName(HttpContentHeaders headers)
        {
            string fn = headers.ContentDisposition.FileName.Trim('"');
            //扩展名
            string extension = Path.GetExtension(fn).ToLower();
            if (extension.Equals(".jpg", StringComparison.CurrentCultureIgnoreCase)
                || extension.Equals(".png", StringComparison.CurrentCultureIgnoreCase)
                || extension.Equals(".gif", StringComparison.CurrentCultureIgnoreCase)
                || extension.Equals(".mp4", StringComparison.CurrentCultureIgnoreCase))
            {
                FileName = string.Concat(_snowflakeId.NewId().ToString(), extension);
                ThumbnailFileName = string.Concat(_snowflakeId.NewId().ToString(), ".png");


                return FileName;
            }
            throw new InvalidOperationException("上传文件类型错误");
        }

        /// <summary>
        /// 文件名
        /// </summary>
        public string FileName
        { get; private set; }


        /// <summary>
        /// 缩略图文件名
        /// </summary>
        public string ThumbnailFileName
        { get; private set; }
    }
}
