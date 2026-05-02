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
    /// 区划服务
    /// </summary>
    public class DivisionAppService : BaseAppService<Division, DivisionListDto, DivisionDto, GetDivisionListDto, CreateDivisionDto, UpdateDivisionDto>, IDivisionAppService
    {
        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="repository"></param>
        public DivisionAppService(IDivisionRepository repository) : base(repository)
        {

        }

        /// <summary>
        /// 创建过滤条件
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        protected override ISelect<Division> CreateGetListSelector(GetDivisionListDto input)
        {
            return _repository.Select
                .WhereIf(!input.DivisionCode.IsNullOrWhiteSpace(), x => x.DivisionCode.Contains(input.DivisionCode))
                .WhereIf(!input.DivisionName.IsNullOrWhiteSpace(), x => x.DivisionName.Contains(input.DivisionName))
                .WhereIf(input.LevelNumber.HasValue, x => x.LevelNumber == input.LevelNumber);
        }

        /// <summary>
        /// 应用排序
        /// </summary>
        /// <param name="selector"></param>
        /// <param name="input"></param>
        protected override void ApplySorting(ISelect<Division> selector, GetDivisionListDto input)
        {
            if (input.Sorting.IsNullOrWhiteSpace())
            {
                selector.OrderByDescending(x => x.Id);
                return;
            }
            input.Sorting = input.Sorting.Trim().ToLower();
            switch (input.Sorting)
            {
                case "divisioncode asc": selector.OrderBy(x => x.DivisionCode); break;
                case "divisioncode desc": selector.OrderByDescending(x => x.DivisionCode); break;
                case "divisionname asc": selector.OrderBy(x => x.DivisionName); break;
                case "divisionname desc": selector.OrderByDescending(x => x.DivisionName); break;
                case "levelnumber asc": selector.OrderBy(x => x.LevelNumber); break;
                case "levelnumber desc": selector.OrderByDescending(x => x.LevelNumber); break;
                default: selector.OrderByDescending(x => x.Id); break;
            }
        }

        /// <summary>
        /// 获取区划列表
        /// </summary>
        /// <returns></returns>
        public IList<DivisionTreeDto> GetAllDivision()
        {
            var divisionList = _repository.Select.OrderBy(x => x.DivisionCode).ToList();
            var divisionTreeList = this.ObjectMapper.Map<List<DivisionTreeDto>>(divisionList);
            var result = OperationParentData(divisionTreeList, "23");
            result[0].State = "open";
            return result;
        }

        /// <summary>
        /// 获取区划列表
        /// </summary>
        /// <returns></returns>
        public IList<DivisionTreeDto> GetDivisionTree(FilterDivisionTreeDto dto)
        {
            var divisionList = _repository.Select
                .WhereIf(dto.MinLevelNumber.HasValue, x => x.LevelNumber >= dto.MinLevelNumber.Value)
                .WhereIf(dto.MaxLevelNumber.HasValue, x => x.LevelNumber <= dto.MaxLevelNumber.Value)
                .OrderBy(x => x.DivisionCode)
                .ToList();

            var divisionTreeList = this.ObjectMapper.Map<List<DivisionTreeDto>>(divisionList);
            var result = OperationParentData(divisionTreeList, "23");
            result[0].State = "open";
            return result;
        }

        /// <summary>
        /// 根据
        /// </summary>
        /// <param name="divisionCode"></param>
        /// <returns></returns>
        public IList<DivisionTreeDto> GetChildList(string divisionCode)
        {
            var divisionList = _repository.Select.Where(x => x.ParentDivisionCode == divisionCode).OrderBy(x => x.DivisionCode).ToList();
            return this.ObjectMapper.Map<List<DivisionTreeDto>>(divisionList);
        }

        private List<DivisionTreeDto> OperationParentData(List<DivisionTreeDto> treeDataList, string parentDivisionCode)
        {
            var data = treeDataList.Where(x => x.ParentDivisionCode == parentDivisionCode);
            List<DivisionTreeDto> list = new List<DivisionTreeDto>();
            foreach (var item in data)
            {
                OperationChildData(treeDataList, item);
                list.Add(item);
            }
            return list;
        }

        private void OperationChildData(List<DivisionTreeDto> treeDataList, DivisionTreeDto parentItem)
        {
            var subItems = treeDataList.Where(x => x.ParentDivisionCode == parentItem.DivisionCode).ToList();
            if (subItems.Count != 0)
            {
                parentItem.Children = new List<DivisionTreeDto>();
                parentItem.Children.AddRange(subItems);
                foreach (var subItem in subItems)
                {
                    OperationChildData(treeDataList, subItem);
                }
            }
            else
            {
                parentItem.State = "open";
                parentItem.Children = null;
            }
        }
    }
}
