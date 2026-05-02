using Abp.Dependency;
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Text;

namespace Yczy.Core
{
    public interface ICaptchaManager : ISingletonDependency
    {
        string GenerateCode(int codeLength);

        Bitmap GenerateImage(string code, int imageWidth, int imageHeight, int fontSize);

        Bitmap Generate(int codeLength, int imageWidth, int imageHeight, int fontSize, out string code);

        Bitmap Generate(out string code);
    }
}
