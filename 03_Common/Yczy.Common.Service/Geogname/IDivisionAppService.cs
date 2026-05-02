using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Http;
using Yczy.Common.Model;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 行政区划服务接口
    /// </summary>
    public interface IDivisionAppService : IBaseAppService<Division, DivisionListDto, DivisionDto, GetDivisionListDto, CreateDivisionDto, UpdateDivisionDto>
    {
        /// <summary>
        /// 获取行政区划代码
        /// </summary>
        /// <returns></returns>
        [HttpPost]
        [HttpGet]
        IList<DivisionTreeDto> GetAllDivision();

        /// <summary>
        /// 获取树形行政区划代码
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        IList<DivisionTreeDto> GetDivisionTree(FilterDivisionTreeDto dto);

        /// <summary>
        /// 获取子列表
        /// </summary>
        /// <param name="divisionCode">行政区划代码</param>
        /// <returns></returns>
        [HttpGet]
        IList<DivisionTreeDto> GetChildList(string divisionCode);
    }
}
