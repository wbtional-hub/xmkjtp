using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Common.Model
{
    /// <summary>
    /// 操作终端
    /// </summary>
    public class OperationTerminal
    {
        private static string _web = "Web";
        private static string _app = "App";
        private static string _desktop = "Desktop";
        private static string _miniProgram = "MiniProgram";

        /// <summary>
        /// 网页应用
        /// </summary>
        public static string Web
        {
            get
            {
                return _web;
            }
        }

        /// <summary>
        /// 移动应用
        /// </summary>
        public static string App
        {
            get
            {
                return _app;
            }
        }

        /// <summary>
        /// 桌面应用
        /// </summary>
        public static string Desktop
        {
            get
            {
                return _desktop;
            }
        }

        /// <summary>
        /// 小程序
        /// </summary>
        public static string MiniProgram
        {
            get
            {
                return _miniProgram;
            }
        }


    }
}
