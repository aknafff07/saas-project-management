package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/aknafff07/saas-project-management/backend/internal/models" // Sesuaikan nama module
	"github.com/aknafff07/saas-project-management/backend/internal/services"
)

type AuthHandler struct {
	AuthService *services.AuthService
}

func NewAuthHandler(authService *services.AuthService) *AuthHandler {
	return &AuthHandler{AuthService: authService}
}

// Endpoint untuk Register
func (h *AuthHandler) Register(c *fiber.Ctx) error {
	var req models.RegisterRequest
	
	// Parsing JSON request dari body
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	// Panggil service untuk register
	if err := h.AuthService.Register(&req); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mendaftarkan user: " + err.Error()})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"message": "User berhasil didaftarkan"})
}

// Endpoint untuk Login
func (h *AuthHandler) Login(c *fiber.Ctx) error {
	var req models.LoginRequest
	
	// Parsing JSON request
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	// Panggil service untuk verifikasi dan generate token
	token, err := h.AuthService.Login(&req)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	// Kembalikan token ke user
	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"message": "Login berhasil",
		"token":   token,
	})
}