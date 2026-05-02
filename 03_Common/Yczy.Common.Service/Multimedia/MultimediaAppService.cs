using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using Abp.Extensions;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 多媒体服务
    /// </summary>
    public class MultimediaAppService : ApplicationService, IMultimediaAppService
    {
        private readonly IMultimediaRepository _multimediaRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="multimediaRepository"></param>
        public MultimediaAppService(IMultimediaRepository multimediaRepository)
        {
            _multimediaRepository = multimediaRepository;
        }

        /// <summary>
        /// 创建
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool Create(Multimedia dto)
        {
            _multimediaRepository.Insert(dto);
            return true;
        }

        /// <summary>
        /// 获取列表 api/Multimedia/GetList
        /// </summary>
        /// <param name="dto">过滤Dto</param>
        /// <returns></returns>
        public PagedResultDto<MultimediaListDto> GetList(FilterMultimediaDto dto)
        {
            var historicalRecordList = _multimediaRepository.Select
                .WhereIf(dto.StartTime.HasValue, x => x.CreateTime >= dto.StartTime.Value)
                .WhereIf(dto.EndTime.HasValue, x => x.CreateTime <= dto.EndTime.Value)
                .OrderBy(x => x.CreateTime)
                .Count(out long total)
                .Skip((dto.Page - 1) * dto.Size)
                .Take(dto.Size)
                .ToList();
            var items = this.ObjectMapper.Map<List<MultimediaListDto>>(historicalRecordList);
            return new PagedResultDto<MultimediaListDto>((int)total, items);
        }

        /// <summary>
        /// 删除文件
        /// </summary>
        /// <param name="id"></param>
        /// <returns></returns>
        public bool Delete(long id)
        {
            var entity = _multimediaRepository.Select.Where(x => x.Id == id).ToOne();
            if (entity == null)
            {
                return true;
            }
            string serverPath = HttpContext.Current.Server.MapPath("~/");
            string filePath = Path.Combine(serverPath, entity.FilePath);
            string thumbnailFilePath = Path.Combine(serverPath, entity.ThumbnailFilePath);
            _multimediaRepository.Orm.Transaction(() =>
            {
                if (File.Exists(filePath))
                {
                    File.Delete(filePath);
                }
                if (File.Exists(thumbnailFilePath))
                {
                    File.Delete(thumbnailFilePath);
                }
                _multimediaRepository.Delete(id);
            });
            return true;
        }

        /// <summary>
        /// 复制
        /// </summary>
        /// <param name="dto">复制多媒体Dto</param>
        /// <returns></returns>
        public List<MultimediaListDto> Copy(CopyMultimediaDto dto)
        {
            ISnowflakeId snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();
            var list = _multimediaRepository.Select
                .Where(x => x.DataId == dto.DataId)
                .WhereIf(!dto.OldDataKey.IsNullOrWhiteSpace(), x => x.DataKey == dto.OldDataKey).ToList();

            list.ForEach(x =>
            {
                x.Id = snowflakeId.NewId();
                x.DataKey = dto.NewDataKey;
                x.DataId = null;
                x.CreateTime = DateTime.Now;
            });

            _multimediaRepository.Insert(list);
            return this.ObjectMapper.Map<List<MultimediaListDto>>(list);
        }
    }
}
