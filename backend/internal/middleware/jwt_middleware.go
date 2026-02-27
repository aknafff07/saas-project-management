package middleware

import (
	"os"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

// JWTMiddleware adalah fungsi untuk memvalidasi token JWT pada setiap request
func JWTMiddleware() fiber.Handler {
	return func(c *fiber.Ctx) error {
		// 1. Ambil header Authorization
		authHeader := c.Get("Authorization")
		if authHeader == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Akses ditolak: Token tidak ditemukan"})
		}

		// 2. Format token harus "Bearer <token>"
		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Format token tidak valid. Gunakan: Bearer <token>"})
		}

		tokenString := parts[1]
		secret := os.Getenv("JWT_SECRET")

		// 3. Parsing dan validasi token
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			// Pastikan algoritma token sesuai (HMAC)
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fiber.NewError(fiber.StatusUnauthorized, "Metode token tidak valid")
			}
			return []byte(secret), nil
		})

		if err != nil || !token.Valid {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Token tidak valid atau sudah kedaluwarsa"})
		}

		// 4. Ekstrak data (claims) dari dalam token
		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Gagal membaca data dari token"})
		}

		// 5. Simpan user_id ke dalam context Fiber
		// Ini sangat penting agar handler berikutnya (misal: handler pembuat project) 
		// tahu siapa user yang sedang melakukan aksi tersebut.
		c.Locals("user_id", claims["user_id"])

		// Lanjutkan ke handler/controller berikutnya
		return c.Next()
	}
}