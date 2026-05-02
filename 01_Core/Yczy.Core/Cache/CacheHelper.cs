using CSRedis;
using EasyCaching.Core;
using EasyCaching.CSRedis;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Yczy.Core
{
    /// <summary>
    /// 缓存管理器
    /// </summary>
    public class CacheHelper
    {
        #region 单例模式

        private static readonly CacheHelper instance = new CacheHelper();

        // 显式静态构造函数告诉C＃编译器
        // 不要将类型标记为BeforeFieldInit
        static CacheHelper()
        {
        }

        private CacheHelper()
        {
        }

        public static CacheHelper Instance
        {
            get
            {
                return instance;
            }
        }

        #endregion

        const string CACHING_NAME = "ms";

        const string PATTERN_TEMPLATE = "{0}{1}*";

        private IEasyCachingProvider _cache;

        public IEasyCachingProvider Cache
        {
            get { return _cache; }
        }

        public void Init()
        {
            IServiceCollection services = new ServiceCollection();
            services.AddEasyCaching(option =>
            {
                List<string> connectionStrings = new List<string>();
                connectionStrings.Add(ConfigurationManager.AppSettings["Redis"]);

                option.UseCSRedis(config =>
                {
                    config.DBConfig = new CSRedisDBOptions { ConnectionStrings = connectionStrings };
                }, CACHING_NAME);
            });

            IServiceProvider serviceProvider = services.BuildServiceProvider();
            var factory = serviceProvider.GetService<IEasyCachingProviderFactory>();
            _cache = factory.GetCachingProvider(CACHING_NAME);

            RedisHelper.Initialization(new CSRedisClient(ConfigurationManager.AppSettings["Redis"]));
        }

        public void Remove(string cacheKey)
        {
            Cache.Remove(cacheKey);
        }

        public void RemoveAll(IEnumerable<string> cacheKeys)
        {
            Cache.RemoveAll(cacheKeys);
        }

        public void Set<T>(string cacheKey, T cacheValue, TimeSpan expiration)
        {
            Cache.Set<T>(cacheKey, cacheValue, expiration);
        }

        public T Get<T>(string cacheKey)
        {
            var ret = Cache.Get<T>(cacheKey);
            if (ret.HasValue)
            {
                return ret.Value;
            }
            return default(T);
        }

        /// <summary>
        /// 根据前缀删除
        /// </summary>
        /// <param name="prefix"></param>
        public void RemoveByPrefix(string prefix)
        {
            string[] array = RedisHelper.Keys(string.Format(PATTERN_TEMPLATE, RedisHelper.Prefix, prefix));
            if (array == null || !array.Any())
            {
                return;
            }
            if (!string.IsNullOrEmpty(RedisHelper.Prefix))
            {
                int prefixLength = RedisHelper.Prefix.Length;
                List<string> list = new List<string>();
                foreach (string key in array)
                {
                    list.Add(key.Substring(prefixLength));
                }
                Cache.RemoveAll(list);
            }
            else
            {
                Cache.RemoveAll(array);
            }
        }
    }
}
