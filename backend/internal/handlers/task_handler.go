package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/aknafff07/saas-project-management/backend/internal/models"
	"github.com/aknafff07/saas-project-management/backend/internal/services"
)

type TaskHandler struct {
	TaskService *services.TaskService
}

func NewTaskHandler(service *services.TaskService) *TaskHandler {
	return &TaskHandler{TaskService: service}
}

func (h *TaskHandler) CreateTask(c *fiber.Ctx) error {
	projectID := c.Params("project_id")
	var req models.CreateTaskRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	task, err := h.TaskService.CreateTask(&req, projectID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal membuat task"})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"message": "Task berhasil dibuat", "task": task})
}

func (h *TaskHandler) GetTasks(c *fiber.Ctx) error {
	projectID := c.Params("project_id")
	tasks, err := h.TaskService.GetTasks(projectID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil data task"})
	}
	if tasks == nil {
		tasks = []models.Task{}
	}
	return c.Status(fiber.StatusOK).JSON(fiber.Map{"data": tasks})
}

func (h *TaskHandler) UpdateTaskStatus(c *fiber.Ctx) error {
	taskID := c.Params("task_id")
	var req models.UpdateTaskStatusRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	if err := h.TaskService.UpdateStatus(taskID, &req); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal update status task"})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Status task berhasil diperbarui"})
}

func (h *TaskHandler) UpdateTaskDetails(c *fiber.Ctx) error {
	taskID := c.Params("task_id")

	var req models.UpdateTaskDetailsRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format input tidak valid"})
	}

	if err := h.TaskService.UpdateTaskDetails(taskID, &req); err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Detail task berhasil diperbarui"})
}

func (h *TaskHandler) DeleteTask(c *fiber.Ctx) error {
	taskID := c.Params("task_id")

	if err := h.TaskService.DeleteTask(taskID); err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Task berhasil dihapus"})
}