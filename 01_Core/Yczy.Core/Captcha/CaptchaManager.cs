using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Drawing;
using System.Configuration;

namespace Yczy.Core
{
    public class CaptchaManager : ICaptchaManager
    {
        private int _captchaCodeLength;
        private int _captchaImageWidth;
        private int _captchaImageHeight;
        private int _captchaFontSize;

        public CaptchaManager()
        {
            _captchaCodeLength = int.Parse(ConfigurationManager.AppSettings["CaptchaCodeLength"]);
            _captchaImageWidth = int.Parse(ConfigurationManager.AppSettings["CaptchaImageWidth"]);
            _captchaImageHeight = int.Parse(ConfigurationManager.AppSettings["CaptchaImageHeight"]);
            _captchaFontSize = int.Parse(ConfigurationManager.AppSettings["CaptchaFontSize"]);
        }

        public string GenerateCode(int codeLength)
        {
            string code = string.Empty;

            //验证码的字符集，去掉了一些容易混淆的字符 
            char[] character = { '2', '3', '4', '5', '6', '8', '9', 'a', 'b', 'd', 'e', 'f', 'h', 'k', 'm', 'n', 'r', 'x', 'y', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'W', 'X', 'Y' };
            Random rnd = new Random();
            //生成验证码字符串 
            for (int i = 0; i < codeLength; i++)
            {
                code += character[rnd.Next(character.Length)];
            }
            return code;
        }

        public Bitmap GenerateImage(string code, int imageWidth, int imageHeight, int fontSize)
        {
            //颜色列表，用于验证码、噪线、噪点 
            Color[] color = { Color.Black, Color.Red, Color.Blue, Color.Green, Color.Orange, Color.Brown, Color.Brown, Color.DarkBlue };
            //字体列表，用于验证码 
            string[] font = { "Times New Roman", "Verdana", "Arial", "Gungsuh", "Impact" };

            //创建画布
            Bitmap bmp = new Bitmap(imageWidth, imageHeight);
            Graphics g = Graphics.FromImage(bmp);
            g.Clear(Color.White);
            //画噪线 
            Random rnd = new Random();
            for (int i = 0; i < 1; i++)
            {
                int x1 = rnd.Next(imageWidth);
                int y1 = rnd.Next(imageHeight);
                int x2 = rnd.Next(imageWidth);
                int y2 = rnd.Next(imageHeight);
                Color clr = color[rnd.Next(color.Length)];
                g.DrawLine(new Pen(clr), x1, y1, x2, y2);
            }
            //画验证码字符串 
            for (int i = 0; i < code.Length; i++)
            {
                string fnt = font[rnd.Next(font.Length)];
                Font ft = new Font(fnt, fontSize);
                Color clr = color[rnd.Next(color.Length)];
                g.DrawString(code[i].ToString(), ft, new SolidBrush(clr), (float)i * 18 + 2, (float)0);
            }
            //画噪点 
            for (int i = 0; i < 100; i++)
            {
                int x = rnd.Next(bmp.Width);
                int y = rnd.Next(bmp.Height);
                Color clr = color[rnd.Next(color.Length)];
                bmp.SetPixel(x, y, clr);
            }
            return bmp;
        }

        public Bitmap Generate(int codeLength, int imageWidth, int imageHeight, int fontSize, out string code)
        {
            code = GenerateCode(codeLength);
            return GenerateImage(code, imageWidth, imageHeight, fontSize);
        }

        /// <summary>
        /// 生存验证码(系统默认配置)
        /// </summary>
        /// <param name="code"></param>
        /// <returns></returns>
        public Bitmap Generate(out string code)
        {
            code = GenerateCode(_captchaCodeLength);

            return GenerateImage(code,
                _captchaImageWidth,
                _captchaImageHeight,
                _captchaFontSize);
        }
    }
}
