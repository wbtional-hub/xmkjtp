using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Service
{
    public class SendSmsDto
    {
        public List<string> PhoneNumberList
        { get; set; }

        public string Content
        { get; set; }

        public string TemplateParam
        { get; set; }

        public string TemplateCode
        { get; set; }
    }
}
