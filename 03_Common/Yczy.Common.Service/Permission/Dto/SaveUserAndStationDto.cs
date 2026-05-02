using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class SaveUserAndStationDto
    {
        public List<CreateUserAndStationDto> Data
        { get; set; }

        [Required]
        public long UserId
        { get; set; }
    }
}
