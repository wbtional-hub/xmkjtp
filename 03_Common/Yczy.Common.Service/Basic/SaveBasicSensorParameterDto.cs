using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 保存dto
    /// </summary>
    public class SaveBasicSensorParameterDto
    {
        public List<CreateBasicSensorParameterDto> CreatedList
        { get; set; }

        public List<UpdateBasicSensorParameterDto> UpdatedList
        { get; set; }

        public List<DeleteBasicSensorParameterDto> DeletedList
        { get; set; }
    }
}
