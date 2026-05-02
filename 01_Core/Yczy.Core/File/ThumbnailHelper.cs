using ExifLib;
using MediaToolkit;
using MediaToolkit.Model;
using MediaToolkit.Options;
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;

namespace Yczy.Core
{
    /// <summary>
    /// 缩略图帮助
    /// </summary>
    public static class ThumbnailHelper
    {
        /// <summary>
        /// 生成缩略图
        /// </summary>
        /// <param name="originalImagePath">原图</param>
        /// <param name="thumbnailPath">png格式的缩略图</param>
        /// <param name="width">图片宽度</param>
        /// <param name="height">图片高度</param>
        /// <param name="mode">生成模型</param>
        public static void MakeThumbnail(string originalImagePath, string thumbnailPath, int width = 280, int height = 210, MakeThumbnailMode mode = MakeThumbnailMode.Cut)
        {
            string ext = Path.GetExtension(originalImagePath).ToLower();
            bool isVideo = ext.Equals(".mp4");
            try
            {
                if (isVideo)
                {
                    string newFilname = string.Concat(Path.GetFileNameWithoutExtension(originalImagePath), "_", Guid.NewGuid().ToString("N"), ".png");
                    string tempThumbnailPath = Path.Combine(Path.GetDirectoryName(originalImagePath), newFilname);
                    MakeVideoThumbnail(originalImagePath, tempThumbnailPath);
                    originalImagePath = tempThumbnailPath;
                }
                FileInfo fileInfo = new FileInfo(originalImagePath);
                using (FileStream fileStream = fileInfo.Open(FileMode.Open))
                {
                    JpegInfo jpegInfo = ExifReader.ReadJpeg(fileStream);
                    using (Bitmap image = new Bitmap(fileStream))
                    {
                        int w = image.Width;
                        int h = image.Height;
                        Rotating(image,ref w, ref h, (int)jpegInfo.Orientation);
                        Bitmap bitmap = GetThumBitmap(image, width, height, mode);
                        bitmap.Save(thumbnailPath, ImageFormat.Png);
                        bitmap.Dispose();
                    }
                    fileStream.Close();
                }
                if (isVideo)
                {
                    File.Delete(originalImagePath);
                }
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        /// <summary>
        /// 获取视频的缩略图
        /// </summary>
        /// <param name="originalImagePath"></param>
        /// <param name="thumbnailPath"></param>
        private static void MakeVideoThumbnail(string originalImagePath, string thumbnailPath)
        {
            var inputFile = new MediaFile { Filename = originalImagePath };
            var outputFile = new MediaFile { Filename = thumbnailPath };

            using (var engine = new Engine())
            {
                engine.GetMetadata(inputFile);
                ConversionOptions options;
                double totalSeconds = inputFile.Metadata.Duration.TotalSeconds;
                if (totalSeconds > 3)
                {
                    options = new ConversionOptions { Seek = TimeSpan.FromSeconds(3) };
                }
                else
                {
                    if (totalSeconds > 1)
                    {
                        totalSeconds = 1;
                    }
                    else
                    {
                        totalSeconds = 0;
                    }
                    options = new ConversionOptions { Seek = TimeSpan.FromSeconds(totalSeconds) };
                }
                engine.GetThumbnail(inputFile, outputFile, options);
            }
        }

        /// <summary>
        /// 获取缩略图
        /// </summary>
        /// <param name="originalImage"></param>
        /// <param name="width"></param>
        /// <param name="height"></param>
        /// <param name="mode"></param>
        /// <returns></returns>
        private static Bitmap GetThumBitmap(Image originalImage, int width, int height, MakeThumbnailMode mode)
        {
            Bitmap bitmap;
            int thumbWidth = width;
            int thumbHeight = height;
            int x = 0;
            int y = 0;
            int originalWidth = originalImage.Width;
            int originalHeight = originalImage.Height;
            if (mode == MakeThumbnailMode.Auto)
            {
                if (thumbWidth > thumbHeight)
                {
                    mode = MakeThumbnailMode.W;
                }
                else
                {
                    mode = MakeThumbnailMode.H;
                }

            }
            if (originalHeight < thumbHeight && originalWidth < thumbWidth)
            {
                thumbWidth = originalWidth;
                thumbHeight = originalHeight;
            }
            switch (mode)
            {
                case MakeThumbnailMode.W:
                    thumbHeight = originalHeight * width / originalWidth;
                    break;
                case MakeThumbnailMode.H:
                    thumbWidth = originalWidth * height / originalHeight;
                    break;
                case MakeThumbnailMode.HW:
                    break;
                case MakeThumbnailMode.Cut:
                    if ((double)originalWidth / (double)originalHeight > (double)width / (double)height)
                    {
                        originalHeight = originalImage.Height;
                        originalWidth = width * originalHeight / height;
                        y = 0;
                        x = (originalImage.Width - originalWidth) / 2;
                    }
                    else
                    {
                        originalWidth = originalImage.Width;
                        originalHeight = height * originalWidth / width;
                        x = 0;
                        y = (originalImage.Height - originalHeight) / 2;
                    }
                    break;
            }
            bitmap = new Bitmap(thumbWidth, thumbHeight);
            bitmap.MakeTransparent(Color.Transparent);
            Graphics graphics = Graphics.FromImage(bitmap);
            graphics.Clear(Color.Transparent);
            graphics.DrawImage(originalImage, new Rectangle(0, 0, thumbWidth, thumbHeight), new Rectangle(x, y, originalWidth, originalHeight), GraphicsUnit.Pixel);
            graphics.Dispose();
            return bitmap;
        }

        public static void Rotating(Bitmap img, ref int width, ref int height, int orien)
        {
            int ow = width;
            switch (orien)
            {
                case 2:
                    img.RotateFlip(RotateFlipType.RotateNoneFlipX); //horizontal flip
                    break;
                case 3:
                    img.RotateFlip(RotateFlipType.Rotate180FlipNone); //right-top
                    break;
                case 4:
                    img.RotateFlip(RotateFlipType.RotateNoneFlipY); //vertical flip
                    break;
                case 5:
                    img.RotateFlip(RotateFlipType.Rotate90FlipX);
                    break;
                case 6:
                    img.RotateFlip(RotateFlipType.Rotate90FlipNone); //right-top
                    width = height;
                    height = ow;
                    break;
                case 7:
                    img.RotateFlip(RotateFlipType.Rotate270FlipX);
                    break;
                case 8:
                    img.RotateFlip(RotateFlipType.Rotate270FlipNone); //left-bottom
                    width = height;
                    height = ow;
                    break;
                default:
                    break;
            }
        }
    }
    public enum MakeThumbnailMode
    {
        Auto,//自动裁剪模式
        W,//指定宽，高按比例
        H, //指定高，宽按比例
        HW,//指定高，宽缩放
        Cut//指定宽，高裁剪
    }
}
