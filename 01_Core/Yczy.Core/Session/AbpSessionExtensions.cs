using Abp.Runtime.Security;
using Abp.Runtime.Session;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Yczy.Core
{
    public static class AbpSessionExtensions
    {
        public static string GetUsername(this IAbpSession session)
        {
            return GetClaimValue(AbpClaimTypes.UserName);
        }

        public static string GetRealname(this IAbpSession session)
        {
            return GetClaimValue("RealName");
        }

        private static string GetClaimValue(string claimType)
        {
            var claimsPrincipal = DefaultPrincipalAccessor.Instance.Principal;

            var claim = claimsPrincipal?.Claims.FirstOrDefault(c => c.Type == claimType);
            if (string.IsNullOrEmpty(claim?.Value))
                return null;

            return claim.Value;
        }
    }
}