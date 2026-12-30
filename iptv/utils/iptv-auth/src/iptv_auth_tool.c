/* IPTV portal Authenticator generator (China Telecom CTC 3DES spec)
 * usage: iptv-auth <encry_token> <ip> <userid> <stbid> <mac> <password> [random]
 * builds: random$encry_token$userid$stbid$ip$mac$990070|$CTC
 * encrypts with 3DES-ECB, key = password padded with '0' to 24 bytes, PKCS7 pad
 * prints uppercase hex Authenticator
 */
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <openssl/evp.h>

int main(int argc, char **argv) {
    if (argc < 7) {
        fprintf(stderr, "usage: %s <encry_token> <ip> <userid> <stbid> <mac> <password> [random]\n", argv[0]);
        return 2;
    }
    const char *token = argv[1], *ip = argv[2], *userid = argv[3];
    const char *stbid = argv[4], *mac = argv[5], *password = argv[6];
    const char *rnd = argc > 7 ? argv[7] : "11400504";
    char plain[512];
    int plen = snprintf(plain, sizeof(plain), "%s$%s$%s$%s$%s$%s$990070|$CTC",
                        rnd, token, userid, stbid, ip, mac);
    if (plen <= 0 || plen >= (int)sizeof(plain)) { fprintf(stderr, "plaintext too long\n"); return 1; }
    unsigned char key[24];
    memset(key, '0', sizeof(key));
    size_t klen = strlen(password);
    if (klen > sizeof(key)) klen = sizeof(key);
    memcpy(key, password, klen);

    EVP_CIPHER_CTX *ctx = EVP_CIPHER_CTX_new();
    if (!ctx) return 1;
    unsigned char out[600];
    int outl1 = 0, outl2 = 0;
    if (EVP_EncryptInit_ex(ctx, EVP_des_ede3_ecb(), NULL, key, NULL) != 1 ||
        EVP_EncryptUpdate(ctx, out, &outl1, (const unsigned char *)plain, plen) != 1 ||
        EVP_EncryptFinal_ex(ctx, out + outl1, &outl2) != 1) {
        fprintf(stderr, "3DES encrypt failed\n");
        EVP_CIPHER_CTX_free(ctx);
        return 1;
    }
    EVP_CIPHER_CTX_free(ctx);
    int total = outl1 + outl2;
    for (int i = 0; i < total; i++) printf("%02X", out[i]);
    printf("\n");
    return 0;
}
