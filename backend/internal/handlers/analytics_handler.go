package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/aknafff07/saas-project-management/backend/internal/services"
)

type AnalyticsHandler struct {
	AnalyticsService *services.AnalyticsService
}

func NewAnalyticsHandler(service *services.AnalyticsService) *AnalyticsHandler {
	return &AnalyticsHandler{AnalyticsService: service}
}

func (h *AnalyticsHandler) GetDashboardStats(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(string) // Ambil ID dari token JWT

	stats, err := h.AnalyticsService.GetDashboardStats(userID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil data analitik"})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"data": stats,
	})
}