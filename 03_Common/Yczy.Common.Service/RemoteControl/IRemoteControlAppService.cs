using Abp.Application.Services;
using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Core;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 远程控制
    /// </summary>
    public interface IRemoteControlAppService : IApplicationService, ITransientDependency
    {
        /// <summary>
        /// 写入数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        Result WriteData(WriteDataDto dto);

        /// <summary>
        /// 短信接收人
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        List<RemoteControlSmsReceiver> GetSmsReceiver(string unit);

        /// <summary>
        /// 发送验证码
        /// </summary>
        /// <param name="cid"></param>
        /// <param name="smsReceiverId"></param>
        /// <param name="unit"></param>
        /// <returns></returns>
        [HttpGet]
        Result SendVerificationCode(string cid, long smsReceiverId, string unit);

        /// <summary>
        /// 使用验证码
        /// </summary>
        /// <param name="cid"></param>
        /// <param name="code"></param>
        /// <returns></returns>
        [HttpGet]
        Result UseVerificationCode(string cid, string code);

        /// <summary>
        /// 写入数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        Task<Result> Operation(OperationInputDto dto);

        /// <summary>
        /// 写入数据
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        Task<Result> SimpleOperation(SimpleOperationInputDto dto);

        /// <summary>
        /// 获取开门记录
        /// </summary>
        /// <param name="page"></param>
        /// <param name="rows"></param>
        /// <returns></returns>
        [HttpGet]
        Result GetOpenDoorList(int page, int rows);

        [HttpGet]
        Result RemoteOpenDoor();
    }
}
