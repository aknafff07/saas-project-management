package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/aknafff07/saas-project-management/backend/internal/models"
	"github.com/aknafff07/saas-project-management/backend/internal/services"
)

type WorkspaceHandler struct {
	WorkspaceService *services.WorkspaceService
}

func NewWorkspaceHandler(service *services.WorkspaceService) *WorkspaceHandler {
	return &WorkspaceHandler{WorkspaceService: service}
}

func (h *WorkspaceHandler) CreateWorkspace(c *fiber.Ctx) error {
	// Mengambil user_id dari JWT Middleware
	userID := c.Locals("user_id").(string)

	var req models.CreateWorkspaceRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	workspace, err := h.WorkspaceService.CreateWorkspace(&req, userID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal membuat workspace"})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"message":   "Workspace berhasil dibuat",
		"workspace": workspace,
	})
}

func (h *WorkspaceHandler) GetUserWorkspaces(c *fiber.Ctx) error {
	// Ambil user_id dari token JWT
	userID := c.Locals("user_id").(string)

	workspaces, err := h.WorkspaceService.GetUserWorkspaces(userID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil data workspace"})
	}

	// Jika tidak ada workspace, kembalikan array kosong [] alih-alih null
	if workspaces == nil {
		workspaces = []models.Workspace{}
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"data": workspaces,
	})
}

func (h *WorkspaceHandler) UpdateWorkspace(c *fiber.Ctx) error {
	workspaceID := c.Params("workspace_id")
	userID := c.Locals("user_id").(string) // Ambil ID user yang sedang login dari token

	var req models.UpdateWorkspaceRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	if err := h.WorkspaceService.UpdateWorkspace(workspaceID, userID, &req); err != nil {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Workspace berhasil diperbarui"})
}

func (h *WorkspaceHandler) DeleteWorkspace(c *fiber.Ctx) error {
	workspaceID := c.Params("workspace_id")
	userID := c.Locals("user_id").(string)

	if err := h.WorkspaceService.DeleteWorkspace(workspaceID, userID); err != nil {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Workspace berhasil dihapus"})
}