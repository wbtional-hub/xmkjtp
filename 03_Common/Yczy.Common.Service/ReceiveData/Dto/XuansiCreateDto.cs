using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 创建Dto
    /// </summary>
    public class XuansiCreateDto
    {
        public int? frmt
        { get; set; }

        public int? ver
        { get; set; }

        public string cid
        { get; set; }

        public List<XuansiCreateDataDto> datas
        { get; set; }
    }
}
