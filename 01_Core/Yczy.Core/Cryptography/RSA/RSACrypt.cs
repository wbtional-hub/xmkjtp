using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;

namespace Yczy.Core
{
    public class RSACrypt
    {
        public string Error_Value = "x07x07x07x07x07";

        private string _publicKey = @"MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCrUnbXhVhIdLHLeZnTTVEqyPWU
w52Jo7u5DahDZ9pa+JJinCyxbkZ7mnJWi1nPFLeIu9UDSNp4xjKNBzR6Yvfvf3vn
iriHf1CJ5EfJgPWTGIHx+1Tvh6xLhgOdNsE6UjZOYQcQ805RDRAN1B6yK2JyTYtF
6S7Sgj35SBEnaq0jQQIDAQAB";

        private string _privateKey = @"MIICXQIBAAKBgQCrUnbXhVhIdLHLeZnTTVEqyPWUw52Jo7u5DahDZ9pa+JJinCyx
bkZ7mnJWi1nPFLeIu9UDSNp4xjKNBzR6Yvfvf3vniriHf1CJ5EfJgPWTGIHx+1Tv
h6xLhgOdNsE6UjZOYQcQ805RDRAN1B6yK2JyTYtF6S7Sgj35SBEnaq0jQQIDAQAB
AoGAetElTR/UyCyQAPRtqCM3Wtqx4zHQ0AlG3ETEKX5b9PdZycN37sLFWHrCGPTR
LzkE0csFy9MAe7BqMNvHbS1h22yqMoEVZwf7sNks3cZePEukw0X4fBhXcIvjYIZt
UGwmJCJXRgF3Nk+pugXOcdlhqGvzNkBHBxxYZlhIOD1MxRkCQQDDkQJ5XuUPCqPE
86RUzpOpAGnbNk6F9kBzZsepetQlEmA5V3M4mPT8c52OJo43JcybaNMVJzQXWMNL
9JmQe3G/AkEA4EOFKQVI9cy7lWWb86Acur/cswBawUkw983ywk31Iu/b7mkSpc+M
WSWGCeuAOgHa0FWXPZQrw+wNCcCjqVKq/wJBALohftBTcAFD6CDgnwwUXNdhzF5W
LqAzgp4TOX7lp5ntBmYtBD3e3nST+WW87mgwcq+LMjOUz3BVC/NzxuCLjPMCQQDE
y7uAgbjCqcQ6l43AvlI3tsHO+pKpZrbn3fwXch2ZaO6QSfgpNPYuDHWRIu3E+Xew
tksfqHS3Wt8eHcQAhCC1AkB0CRMcNUK3aFjiLniaqfEAirlB9J0/DAgSRaCbWf6E
/6b8ycPNW3KVC/taeSSBdqvAp8A/PXthaTTeb5oYUulU";

        public string Message
        { get; set; }

        /// <summary>
        /// 解密
        /// </summary>
        /// <param name="text">密文</param>
        /// <returns></returns>
        public string Decrypt(string text)
        {
            try
            {
                RSACryptoServiceProvider rsaCryptoServiceProvider = CreateRsaProviderFromPrivateKey(_privateKey);
                byte[] res = rsaCryptoServiceProvider.Decrypt(Convert.FromBase64String(text.Replace("%2B", "+")), false);
                return Encoding.UTF8.GetString(res);
            }
            catch (Exception ex)
            {
                this.Message = ex.Message;
                return Error_Value;
            }
        }

        private RSACryptoServiceProvider CreateRsaProviderFromPrivateKey(string privateKey)
        {
            var privateKeyBits = System.Convert.FromBase64String(privateKey);

            var RSA = new RSACryptoServiceProvider();
            var RSAparams = new RSAParameters();

            using (BinaryReader binr = new BinaryReader(new MemoryStream(privateKeyBits)))
            {
                byte bt = 0;
                ushort twobytes = 0;
                twobytes = binr.ReadUInt16();
                if (twobytes == 0x8130)
                    binr.ReadByte();
                else if (twobytes == 0x8230)
                    binr.ReadInt16();
                else
                    throw new Exception("Unexpected value read binr.ReadUInt16()");

                twobytes = binr.ReadUInt16();
                if (twobytes != 0x0102)
                    throw new Exception("Unexpected version");

                bt = binr.ReadByte();
                if (bt != 0x00)
                    throw new Exception("Unexpected value read binr.ReadByte()");

                RSAparams.Modulus = binr.ReadBytes(GetIntegerSize(binr));
                RSAparams.Exponent = binr.ReadBytes(GetIntegerSize(binr));
                RSAparams.D = binr.ReadBytes(GetIntegerSize(binr));
                RSAparams.P = binr.ReadBytes(GetIntegerSize(binr));
                RSAparams.Q = binr.ReadBytes(GetIntegerSize(binr));
                RSAparams.DP = binr.ReadBytes(GetIntegerSize(binr));
                RSAparams.DQ = binr.ReadBytes(GetIntegerSize(binr));
                RSAparams.InverseQ = binr.ReadBytes(GetIntegerSize(binr));
            }

            RSA.ImportParameters(RSAparams);
            return RSA;
        }

        private int GetIntegerSize(BinaryReader binr)
        {
            byte bt = 0;
            byte lowbyte = 0x00;
            byte highbyte = 0x00;
            int count = 0;
            bt = binr.ReadByte();
            if (bt != 0x02)
                return 0;
            bt = binr.ReadByte();

            if (bt == 0x81)
                count = binr.ReadByte();
            else
                if (bt == 0x82)
            {
                highbyte = binr.ReadByte();
                lowbyte = binr.ReadByte();
                byte[] modint = { lowbyte, highbyte, 0x00, 0x00 };
                count = BitConverter.ToInt32(modint, 0);
            }
            else
            {
                count = bt;
            }

            while (binr.ReadByte() == 0x00)
            {
                count -= 1;
            }
            binr.BaseStream.Seek(-1, SeekOrigin.Current);
            return count;
        }
    }
}
