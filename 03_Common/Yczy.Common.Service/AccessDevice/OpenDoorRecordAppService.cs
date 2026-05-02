using Abp.Extensions;
using FreeSql;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 开门记录
    /// </summary>
    public class OpenDoorRecordAppService : BaseAppService<OpenDoorRecord, OpenDoorRecordListDto, OpenDoorRecordDto, FilterOpenDoorRecordDto, CreateOpenDoorRecordDto, UpdateOpenDoorRecordDto>, IOpenDoorRecordAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public OpenDoorRecordAppService(IOpenDoorRecordRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<OpenDoorRecord> CreateGetListSelector(FilterOpenDoorRecordDto input)
        {
            return _repository.Select
               .WhereIf(input.EndTime.HasValue, x => x.EventTime <= input.EndTime)
               .WhereIf(input.StartTime.HasValue, x => x.EventTime >= input.StartTime)
               .WhereIf(!input.EmpName.IsNullOrWhiteSpace(), x => x.EmpName.Contains(input.EmpName))
               .WhereIf(!input.DevName.IsNullOrWhiteSpace(), x => x.DevName.Contains(input.DevName));
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<OpenDoorRecord> CreateGetByIdSelector()
        {
            return _repository.Select;
        }


        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<OpenDoorRecord> selector, FilterOpenDoorRecordDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.EventTime);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "eventtype asc": selector.OrderBy(x => x.EventType); break;
                case "eventtype desc": selector.OrderByDescending(x => x.EventType); break;
                default: selector.OrderByDescending(x => x.EventTime); break;
            }
        }

        public override OpenDoorRecordDto Create(CreateOpenDoorRecordDto input)
        {
            OpenDoorRecord entity = new OpenDoorRecord();
            entity.DataId = input.id;
            entity.EventTime = input.eventTime;
            entity.EmpId = input.empId;
            entity.EmpName = input.empName;
            entity.DevId = input.devId;
            entity.DevName = input.devName;
            entity.EventType = input.eventType;
            entity.CaptureImageUrl = input.captureImageUrl;
            switch (entity.EventType)
            {
                case "0": entity.EventTypeName = "刷卡开门"; break;
                case "4": entity.EventTypeName = "固定密码开门"; break;
                case "8": entity.EventTypeName = "远程开门"; break;
                case "19": entity.EventTypeName = "手机蓝牙开门"; break;
                case "20": entity.EventTypeName = "临时密码开门"; break;
                case "21": entity.EventTypeName = "人脸识别开门"; break;
                case "22": entity.EventTypeName = "人证识别开门"; break;
                case "23": entity.EventTypeName = "二维码开门"; break;
                case "24": entity.EventTypeName = "指纹开门"; break;
                case "25": entity.EventTypeName = "离线二维码开门"; break;
                case "26": entity.EventTypeName = "健康码开门"; break;
                case "67": entity.EventTypeName = "刷身份证开门"; break;
                case "120": entity.EventTypeName = "门已打开【门磁状态】"; break;
                case "121": entity.EventTypeName = "门已关闭【门磁状态】"; break;
                case "122": entity.EventTypeName = "出门按钮开门(按下)"; break;
                case "123": entity.EventTypeName = "出门按钮开门(弹起)"; break;
                case "127": entity.EventTypeName = "个人密码开门"; break;
                case "210": entity.EventTypeName = "对讲开门"; break;
            }
            OpenDoorRecordDto dto;
            using (var uow = _repository.Orm.CreateUnitOfWork())
            {
                _repository.UnitOfWork = uow;
                var newEntity = _repository.Insert(entity);
                dto = MapToEntityDetailsDto(newEntity);
                OnCreate(uow, newEntity, input);
                uow.Commit();
            }
            return dto;
        }
    }
}
