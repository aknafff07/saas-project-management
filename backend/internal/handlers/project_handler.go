package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/aknafff07/saas-project-management/backend/internal/models"
	"github.com/aknafff07/saas-project-management/backend/internal/services"
)

type ProjectHandler struct {
	ProjectService *services.ProjectService
}

func NewProjectHandler(service *services.ProjectService) *ProjectHandler {
	return &ProjectHandler{ProjectService: service}
}

func (h *ProjectHandler) CreateProject(c *fiber.Ctx) error {
	// Ambil workspace_id dari URL parameter
	workspaceID := c.Params("workspace_id")

	var req models.CreateProjectRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	project, err := h.ProjectService.CreateProject(&req, workspaceID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal membuat project"})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"message": "Project berhasil dibuat",
		"project": project,
	})
}

func (h *ProjectHandler) GetProjects(c *fiber.Ctx) error {
	workspaceID := c.Params("workspace_id")

	projects, err := h.ProjectService.GetProjects(workspaceID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil data project"})
	}

	if projects == nil {
		projects = []models.Project{}
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"data": projects})
}

func (h *ProjectHandler) UpdateProject(c *fiber.Ctx) error {
	projectID := c.Params("project_id")

	var req models.UpdateProjectRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	if err := h.ProjectService.UpdateProject(projectID, &req); err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Project berhasil diperbarui"})
}

func (h *ProjectHandler) DeleteProject(c *fiber.Ctx) error {
	projectID := c.Params("project_id")

	if err := h.ProjectService.DeleteProject(projectID); err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Project berhasil dihapus"})
}