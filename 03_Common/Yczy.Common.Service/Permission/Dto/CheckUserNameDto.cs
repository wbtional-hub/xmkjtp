using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 检查用户名Dto
    /// </summary>
    public class CheckUserNameDto
    {
        public string OriginalValue
        { get; set; }

        public long? Id
        { get; set; }
    }
}
