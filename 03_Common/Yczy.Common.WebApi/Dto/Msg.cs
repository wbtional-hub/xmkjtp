using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.WebApi
{
    public class Msg
    {
        public Msg(object _content, string _type = "text")
        {
            type = _type;
            content = _content;
        }

        public string type
        { get; set; }

        public object content
        { get; set; }
    }
}
