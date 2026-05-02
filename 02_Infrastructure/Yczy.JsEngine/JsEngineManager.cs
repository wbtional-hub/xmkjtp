using JavaScriptEngineSwitcher.Core;
using JavaScriptEngineSwitcher.V8;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.JsEngine
{
    public class JsEngineManager : IJsEngineManager
    {
        private static IJsEngine _jsEngine;

        /// <summary>
        /// 初始化
        /// </summary>
        public static void Init()
        {
            //创建JsEngine
            if (_jsEngine != null)
            {
                _jsEngine.Dispose();
            }
            IJsEngineSwitcher engineSwitcher = JsEngineSwitcher.Current;
            engineSwitcher.EngineFactories.Add(new V8JsEngineFactory());
            engineSwitcher.DefaultEngineName = V8JsEngine.EngineName;
            _jsEngine = JsEngineSwitcher.Current.CreateDefaultEngine();
        }

        /// <summary>
        /// 释放
        /// </summary>
        public static void Dispose()
        {
            if (_jsEngine != null)
            {
                _jsEngine.Dispose();
            }
        }

        /// <summary>
        /// 调用函数
        /// </summary>
        /// <param name="functionName"></param>
        /// <param name="args"></param>
        /// <returns></returns>
        public object CallFunction(string functionName, params object[] args)
        {
            return _jsEngine.CallFunction(functionName, args);
        }

        /// <summary>
        /// 是否有函数
        /// </summary>
        /// <param name="functionName"></param>
        /// <returns></returns>
        public bool HasFunction(string functionName)
        {
            return _jsEngine.HasVariable(functionName);
        }

        /// <summary>
        /// 执行代码
        /// </summary>
        /// <param name="code"></param>
        public void Execute(string code)
        {
            _jsEngine.Execute(code);
        }
    }
}
