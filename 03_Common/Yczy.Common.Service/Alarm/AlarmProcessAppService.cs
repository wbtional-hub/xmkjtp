using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Dependency;
using Abp.Extensions;
using Abp.UI;
using FreeSql;
using MiniExcelLibs;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Data;
using System.Data.Common;
using System.Data.SqlClient;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;
using Yczy.Common.Model;
using Yczy.Common.Repository;
using Yczy.Core;
using Yczy.Sms;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 报警处理
    /// </summary>
    public class AlarmProcessAppService : BaseAppService<AlarmProcess, AlarmProcessListDto, AlarmProcessDto, FilterAlarmProcessDto, CreateAlarmProcessDto, UpdateAlarmProcessDto>, IAlarmProcessAppService
    {
        const string PROCESSING_SMS_DATA_FORMAT = "{{\"stationName\":\"{0}\",\"time\":\"{1}\",\"parameterName\":\"{2}\",\"alarmLevel\":\"{3}\",\"alarmReason\":\"{4}\",\"measures\":\"{5}\",\"affectedPeriod\":\"{6}\",\"arrivalTime\":\"{7}\"}}";

        const string PROCESSING_SMS_CONTENT_FORMAT = "正在处理{0}在{1}发生{2}的{3}级报警，报警原因：{4}，处理措施：{5}，预计影响时段：{6}，到场处理时间：{7}";

        const string PROCESSED_SMS_DATA_FORMAT = "{{\"stationName\":\"{0}\",\"time\":\"{1}\",\"parameterName\":\"{2}\",\"alarmLevel\":\"{3}\",\"processedResult\":\"{4}\",\"processedTime\":\"{5}\",\"processedDuration\":\"{6}\",\"effect\":\"{7}\"}}";

        const string PROCESSED_SMS_CONTENT_FORMAT = "已处理{0}在{1}发生{2}的{3}级报警，处理进度：{4}，处理结果：{7}，完成处理时间：{5}，处理时长：{6}";

        const string DATETIME_FORMAT = "yyyy-MM-dd HH:mm";

        const string STATISTICS_SQL = @"select 
	s.Id
	,s.Name
	,p.FullName as CompanyName
	,LevelOneNumber
	,LevelTwoNumber
	,LevelThreeNumber
	,LevelOneCompletedNumber
	,LevelTwoCompletedNumber
	,LevelThreeCompletedNumber
from Biz_BasicStation s 
inner join Biz_BasicStation p on s.ParentId = p.Id
inner join (
	select 
		StationId
		,count(AlarmLevel)  as '报警总数'
		,count(case when AlarmLevel =1 then AlarmLevel else null end) as LevelOneNumber
		,count(case when AlarmLevel =2 then AlarmLevel else null end) as LevelTwoNumber
		,count(case when AlarmLevel =3 then AlarmLevel else null end) as LevelThreeNumber
		,count(case when AlarmLevel =1 and CurrentStatus = '已完成' then AlarmLevel else null end) as LevelOneCompletedNumber
		,count(case when AlarmLevel =2 and CurrentStatus = '已完成' then AlarmLevel else null end) as LevelTwoCompletedNumber
		,count(case when AlarmLevel =3 and CurrentStatus = '已完成' then AlarmLevel else null end) as LevelThreeCompletedNumber
	from Biz_AlarmProcess 
	where 1=1 {0}
	group by StationId
) t on s.Id = t.StationId
where 1=1 {1}
order by s.SerialNumber asc";

        private const string UNSEND_CODE = "0";

        private const string UNSEND_MESSAGE = "Unsent";

        private readonly string _processingTemplateCode = ConfigurationManager.AppSettings["ProcessingTemplateCode"];

        private readonly string _processedTemplateCode = ConfigurationManager.AppSettings["ProcessedTemplateCode"];

        private string _reportPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Template", "AlarmProcessReport.xlsx");

        private string _listPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Template", "AlarmProcessList.xlsx");

        private readonly IAlarmReceiverAndParameterRepository _alarmReceiverAndParameterRepository;

        private readonly ISmsRecordRepository _smsRecordRepository;

        private readonly ISmsReceiverRepository _smsReceiverRepository;

        /// <summary>
        /// 构造函数
        /// </summary>
        public AlarmProcessAppService(IAlarmProcessRepository repository, IAlarmReceiverAndParameterRepository alarmReceiverAndParameterRepository, ISmsRecordRepository smsRecordRepository, ISmsReceiverRepository smsReceiverRepository) : base(repository)
        {
            _alarmReceiverAndParameterRepository = alarmReceiverAndParameterRepository;
            _smsRecordRepository = smsRecordRepository;
            _smsReceiverRepository = smsReceiverRepository;
        }

        /// <summary>
        /// 创建查询列表过滤条件
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        protected override ISelect<AlarmProcess> CreateGetListSelector(FilterAlarmProcessDto dto)
        {
            return _repository.Select
                 .WhereIf(!dto.AlarmType.IsNullOrWhiteSpace(), x => x.AlarmType == dto.AlarmType)
                 .WhereIf(dto.AlarmLevel.HasValue, x => x.AlarmLevel == dto.AlarmLevel)
                 .WhereIf(dto.AlarmLevelArray != null && dto.AlarmLevelArray.Any(), x => dto.AlarmLevelArray.Contains(x.AlarmLevel))
                 .WhereIf(dto.StationId.HasValue, x => x.StationId == dto.StationId)
                 .WhereIf(dto.StartTime.HasValue, x => x.Time >= dto.StartTime)
                 .WhereIf(dto.EndTime.HasValue, x => x.Time < dto.EndTime)
                 .WhereIf(!dto.CurrentStatus.IsNullOrWhiteSpace(), x => x.CurrentStatus == dto.CurrentStatus)
                 .WhereIf(!dto.AlarmReason.IsNullOrWhiteSpace(), x => x.AlarmReason.Contains(dto.AlarmReason))
                 .WhereIf(!dto.Measures.IsNullOrWhiteSpace(), x => x.Measures.Contains(dto.Measures))
                 .WhereIf(dto.StationIdList != null && dto.StationIdList.Any(), x => dto.StationIdList.Contains(x.StationId));
        }

        /// <summary>
        /// 创建查询明细过滤条件
        /// </summary>
        /// <returns></returns>
        protected override ISelect<AlarmProcess> CreateGetByIdSelector()
        {
            return _repository.Select;
        }

        /// <summary>
        /// 报警处理中
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public Result Processing(ProcessingAlarmProcessDto input)
        {
            Result result = new Result(true, "操作成功");
            AlarmProcess entity = _repository.Where(a => a.Id.Equals(input.Id)).First();
            if (entity == null)
            {
                throw new UserFriendlyException(404, "记录不存在或者已被删除");
            }
            if (entity.CurrentStatus != "待处理")
            {
                result.Success = false;
                result.Message = "当前不是待处理状态，不能进行该操作";
                return result;
            }
            ObjectMapper.Map(input, entity);
            entity.ProcessingSubmittedTime = DateTime.Now;
            entity.ProcessingSmsData = string.Format(PROCESSING_SMS_DATA_FORMAT
                , entity.StationName
                , entity.Time.ToString(DATETIME_FORMAT)
                , entity.ParameterName
                , GetLevelText(entity.AlarmLevel)
                , entity.AlarmReason
                , entity.Measures
                , entity.AffectedPeriod
                , entity.ArrivalTime.Value.ToString(DATETIME_FORMAT));
            entity.ProcessingSmsContent = string.Format(PROCESSING_SMS_CONTENT_FORMAT
                , entity.StationName
                , entity.Time.ToString(DATETIME_FORMAT)
                , entity.ParameterName
                , GetLevelText(entity.AlarmLevel)
                , entity.AlarmReason
                , entity.Measures
                , entity.AffectedPeriod
                , entity.ArrivalTime.Value.ToString(DATETIME_FORMAT));
            entity.CurrentStatus = "处理中";
            _repository.Update(entity);
            if (input.SendSms)
            {
                var receiverList = GetAlarmReceiver(entity.ParameterId, entity.AlarmLevel);
                if (receiverList.Any())
                {
                    SaveSmsData(receiverList.Select(x => x.Phone), _processingTemplateCode, entity.ProcessingSmsData, entity.ProcessingSmsContent, entity.Id);
                    string processingSmsReceiver = JsonConvert.SerializeObject(receiverList);
                    _repository.UpdateDiy.Set(x => x.ProcessingNotificatioStatus == "已通知")
                        .Set(x => x.ProcessingSmsReceiver == processingSmsReceiver)
                        .Where(x => x.Id == entity.Id)
                        .ExecuteAffrows();
                }
            }
            return result;
        }

        /// <summary>
        /// 报警处理完成
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public Result Processed(ProcessedAlarmProcessDto input)
        {
            Result result = new Result(true, "操作成功");
            AlarmProcess entity = _repository.Where(a => a.Id.Equals(input.Id)).First();
            if (entity == null)
            {
                throw new UserFriendlyException(404, "记录不存在或者已被删除");
            }
            if (entity.CurrentStatus != "处理中")
            {
                result.Success = false;
                result.Message = "当前不是处理中状态，不能进行该操作";
                return result;
            }
            ObjectMapper.Map(input, entity);
            entity.ProcessedSubmittedTime = DateTime.Now;
            entity.ProcessedSmsData = string.Format(PROCESSED_SMS_DATA_FORMAT
                , entity.StationName
                , entity.Time.ToString(DATETIME_FORMAT)
                , entity.ParameterName
                , GetLevelText(entity.AlarmLevel)
                , entity.ProcessedResult
                , entity.ProcessedTime.Value.ToString(DATETIME_FORMAT)
                , ConvertTimeSpanToChinese(entity.ProcessedTime.Value - entity.Time)
                , entity.Effect);
            entity.ProcessedSmsContent = string.Format(PROCESSED_SMS_CONTENT_FORMAT
                , entity.StationName
                , entity.Time.ToString(DATETIME_FORMAT)
                , entity.ParameterName
                , GetLevelText(entity.AlarmLevel)
                , entity.ProcessedResult
                , entity.ProcessedTime.Value.ToString(DATETIME_FORMAT)
                , ConvertTimeSpanToChinese(entity.ProcessedTime.Value - entity.Time)
                , entity.Effect);
            entity.CurrentStatus = input.ProcessedResult;
            _repository.Update(entity);
            //是否需要发送短息通知
            if (input.SendSms)
            {
                var receiverList = GetAlarmReceiver(entity.ParameterId, entity.AlarmLevel);
                if (receiverList.Any())
                {
                    SaveSmsData(receiverList.Select(x => x.Phone), _processedTemplateCode, entity.ProcessedSmsData, entity.ProcessedSmsContent, entity.Id);
                    string processingSmsReceiver = JsonConvert.SerializeObject(receiverList);
                    _repository.UpdateDiy
                        .Set(x => x.ProcessedNotificatioStatus == "已通知")
                        .Set(x => x.ProcessedSmsReceiver == processingSmsReceiver)
                        .Where(x => x.Id == entity.Id)
                        .ExecuteAffrows();
                }
            }
            return result;
        }

        /// <summary>
        /// 时间差转换成中文
        /// </summary>
        /// <param name="timeSpan"></param>
        /// <returns></returns>
        public string ConvertTimeSpanToChinese(TimeSpan timeSpan)
        {
            StringBuilder chineseTime = new StringBuilder();
            if (timeSpan.Days > 0)
            {
                chineseTime.AppendFormat("{0}天", timeSpan.Days);
            }
            if (timeSpan.Hours > 0)
            {
                chineseTime.AppendFormat("{0}小时", timeSpan.Hours);
            }
            if (timeSpan.Minutes > 0)
            {
                chineseTime.AppendFormat("{0}分钟", timeSpan.Minutes);
            }
            else if (timeSpan.Minutes == 0 && chineseTime.Length == 0)
            {
                chineseTime.Append("0分钟");
            }
            return chineseTime.ToString();
        }

        /// <summary>
        /// 使用排序
        /// </summary>
        /// <param name="selector">选择器</param>
        /// <param name="dto"></param>
        /// <returns></returns>
        protected override void ApplySorting(ISelect<AlarmProcess> selector, FilterAlarmProcessDto dto)
        {
            if (dto.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Time);
                return;
            }
            dto.Sorting = dto.Sorting.Trim().ToLower();
            switch (dto.Sorting)
            {
                case "time asc": selector.OrderBy(x => x.Time); break;
                case "time desc": selector.OrderByDescending(x => x.Time); break;
                case "createtime asc": selector.OrderBy(x => x.CreateTime); break;
                case "CreateTime desc": selector.OrderByDescending(x => x.CreateTime); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 获取报警级别中文文本
        /// </summary>
        /// <param name="alarmLevel"></param>
        /// <returns></returns>
        private string GetLevelText(int alarmLevel)
        {
            string ret;
            switch (alarmLevel)
            {
                case 1: ret = "一"; break;
                case 2: ret = "二"; break;
                case 3: ret = "三"; break;
                default: ret = string.Empty; break;
            }
            return ret;
        }

        /// <summary>
        /// 查询短信接收人
        /// </summary>
        /// <param name="parameterId"></param>
        /// <param name="alarmLevel"></param>
        /// <returns></returns>
        private List<AlarmReceiverSimpleDto> GetAlarmReceiver(long parameterId, int alarmLevel)
        {
            var receiverList = _alarmReceiverAndParameterRepository.Select.Include(x => x.Receiver)
                 .Where(x => x.Receiver.IsEnabled && x.Receiver.Phone != null && x.ParameterId == parameterId)
                 .WhereIf(alarmLevel == 1, x => x.ReceiveLevelOneAlarm == true)
                 .WhereIf(alarmLevel == 2, x => x.ReceiveLevelTwoAlarm == true)
                 .WhereIf(alarmLevel == 3, x => x.ReceiveLevelThreeAlarm == true)
                 .OrderBy(x => x.Receiver.Unit)
                 .OrderBy(x => x.Receiver.SerialNumber)
                 .ToList(x => x.Receiver);
            return ObjectMapper.Map<List<AlarmReceiverSimpleDto>>(receiverList);
        }

        /// <summary>
        /// 统计
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public ListResultDto<AlarmProcessStatisticsDto> Statistics(FilterAlarmProcessSimpleDto dto)
        {
            return new ListResultDto<AlarmProcessStatisticsDto>(GetData(dto));
        }

        /// <summary>
        /// 导出报表
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public HttpResponseMessage ExportReport(FilterAlarmProcessSimpleDto dto)
        {
            //生成数据
            var allDatas = new
            {
                Title = "报警处理统计",
                Datas = GetData(dto),
                StartDate = dto.StartTime.HasValue ? dto.StartTime.Value.ToString("yyyy-MM-dd") : string.Empty,
                EndDate = dto.EndTime.HasValue ? dto.EndTime.Value.ToString("yyyy-MM-dd") : string.Empty
            };

            //生成下载文件数据
            var targetPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Download", "HistoryData", $"{Guid.NewGuid().ToString()}.xlsx");
            MiniExcel.SaveAsByTemplate(targetPath, _reportPath, allDatas);

            var stream = new FileStream(targetPath, FileMode.Open, FileAccess.Read);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StreamContent(stream)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = WebUtility.UrlEncode(string.Concat("报警处理统计", DateTime.Now.ToString("yyyyMMddHHmmss"), ".xlsx"));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }

        private List<AlarmProcessStatisticsDto> GetData(FilterAlarmProcessSimpleDto dto)
        {
            List<SqlParameter> cmdParms = new List<SqlParameter>();
            StringBuilder timeConditions = new StringBuilder();
            if (dto.StartTime.HasValue)
            {
                cmdParms.Add(new SqlParameter("@StartTime", dto.StartTime.Value.Date));
                timeConditions.AppendFormat(" and Time >= @StartTime");
            }
            if (dto.EndTime.HasValue)
            {
                cmdParms.Add(new SqlParameter("@EndTime", dto.EndTime.Value.Date.AddDays(1)));
                timeConditions.AppendFormat(" and Time < @EndTime");
            }
            StringBuilder parentStationIdConditions = new StringBuilder();
            if (dto.ParentStationId.HasValue)
            {
                cmdParms.Add(new SqlParameter("@ParentStationId", dto.ParentStationId.Value));
                parentStationIdConditions.AppendFormat(" and p.Id = @ParentStationId");
            }

            StringBuilder sql = new StringBuilder();
            sql.AppendFormat(STATISTICS_SQL, timeConditions.ToString(), parentStationIdConditions.ToString());
            return _repository.Orm.Ado.Query<AlarmProcessStatisticsDto>(CommandType.Text, sql.ToString(), cmdParms.ToArray());
        }

        /// <summary>
        /// 发送短信
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public bool SendSms(SendSmsDto dto)
        {
            if (dto.PhoneNumberList == null || !dto.PhoneNumberList.Any() || string.IsNullOrWhiteSpace(dto.Content))
            {
                return false;
            }
            SaveSmsData(dto.PhoneNumberList, dto.TemplateCode, dto.TemplateParam, dto.Content, -1);
            return true;
        }

        /// <summary>
        /// 保存发送短信记录和接收人记录
        /// </summary>
        /// <param name="phoneNumberList"></param>
        /// <param name="templateCode"></param>
        /// <param name="paramValue"></param>
        /// <param name="content"></param>
        /// <param name="dataId"></param>
        /// <returns></returns>
        private void SaveSmsData(IEnumerable<string> phoneNumberList, string templateCode, string paramValue, string content, long dataId)
        {
            ISnowflakeId snowflakeId = IocManager.Instance.Resolve<ISnowflakeId>();

            SmsRecord smsRecord = new SmsRecord();
            smsRecord.Id = snowflakeId.NewId();
            smsRecord.SmsTemplateCode = templateCode ?? string.Empty;
            smsRecord.DataId = dataId;
            smsRecord.Content = content;
            smsRecord.ParamValue = paramValue ?? string.Empty;
            smsRecord.SendTime = DateTime.Now;
            if (AbpSession != null && AbpSession.UserId.HasValue)
            {
                smsRecord.SenderUserId = AbpSession.UserId.Value;
            }
            List<SmsReceiver> smsReceiverList = new List<SmsReceiver>();
            foreach (string phone in phoneNumberList)
            {
                SmsReceiver smsReceiver = new SmsReceiver();
                smsReceiver.Id = snowflakeId.NewId();
                smsReceiver.SmsRecordId = smsRecord.Id;
                smsReceiver.ReceiverPhone = phone;
                smsReceiver.Code = UNSEND_CODE;
                smsReceiver.Message = UNSEND_MESSAGE;
                smsReceiverList.Add(smsReceiver);
            }
            _smsRecordRepository.Insert(smsRecord);
            _smsReceiverRepository.Insert(smsReceiverList);
        }


        /// <summary>
        /// 导出报警记录
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        public HttpResponseMessage ExportReportList(FilterAlarmProcessDto dto)
        {
            var selector = CreateGetListSelector(dto);
            selector.Count(out long count);
            if (count < 1 )
            {
                return new HttpResponseMessage(HttpStatusCode.NoContent);
            }
            ApplySorting(selector, dto);
            //生成数据
            var allDatas = new
            {
                Title = "报警处理记录",
                Datas = MapToEntityListDto(selector.ToList()),
                StartDate = dto.StartTime.HasValue ? dto.StartTime.Value.ToString("yyyy-MM-dd HH:mm:ss") : string.Empty,
                EndDate = dto.EndTime.HasValue ? dto.EndTime.Value.ToString("yyyy-MM-dd HH:mm:ss") : string.Empty
            };

            //生成下载文件数据
            var targetPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "Download", "HistoryData", $"{Guid.NewGuid().ToString()}.xlsx");
            MiniExcel.SaveAsByTemplate(targetPath, _listPath, allDatas);

            var stream = new FileStream(targetPath, FileMode.Open, FileAccess.Read);
            HttpResponseMessage message = new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StreamContent(stream)
            };
            message.Content.Headers.ContentType = new MediaTypeHeaderValue("application/x-xls");
            string filename = WebUtility.UrlEncode(string.Concat("报警处理记录", DateTime.Now.ToString("yyyyMMddHHmmss"), ".xlsx"));
            message.Content.Headers.ContentDisposition = new ContentDispositionHeaderValue("attachment")
            {
                FileName = filename
            };
            message.Headers.Add("Access-Control-Expose-Headers", "FileName");
            message.Headers.Add("FileName", filename);
            return message;
        }
    }
}
