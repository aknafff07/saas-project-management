package routes

import (
	"github.com/gofiber/fiber/v2"
	"github.com/aknafff07/saas-project-management/backend/internal/handlers" // Sesuaikan nama module
	"github.com/aknafff07/saas-project-management/backend/internal/middleware" // Sesuaikan nama module
)

func SetupRoutes(app *fiber.App, authHandler *handlers.AuthHandler, workspaceHandler *handlers.WorkspaceHandler, projectHandler *handlers.ProjectHandler, taskHandler *handlers.TaskHandler, analyticsHandler *handlers.AnalyticsHandler) {
	api := app.Group("/api")

	// --- PUBLIC ROUTES (Tidak butuh token) ---
	auth := api.Group("/auth")
	auth.Post("/register", authHandler.Register)
	auth.Post("/login", authHandler.Login)

	// --- PROTECTED ROUTES (Wajib pakai token JWT) ---
	protected := api.Group("/", middleware.JWTMiddleware())

	// Rute Workspace
	workspaces := protected.Group("/workspaces")
	workspaces.Post("/", workspaceHandler.CreateWorkspace)
	workspaces.Get("/", workspaceHandler.GetUserWorkspaces) // <-- TAMBAHKAN BARIS INI
	// TAMBAHKAN DUA BARIS INI:
	workspaces.Put("/:workspace_id", workspaceHandler.UpdateWorkspace)
	workspaces.Delete("/:workspace_id", workspaceHandler.DeleteWorkspace)

	// Rute Project di dalam Workspace
	workspaces.Post("/:workspace_id/projects", projectHandler.CreateProject)
	workspaces.Get("/:workspace_id/projects", projectHandler.GetProjects)

	projects := protected.Group("/projects")

	projects.Put("/:project_id", projectHandler.UpdateProject)
	projects.Delete("/:project_id", projectHandler.DeleteProject)

	// Rute Task di dalam Project
	
	projects.Post("/:project_id/tasks", taskHandler.CreateTask)
	projects.Get("/:project_id/tasks", taskHandler.GetTasks)
	
	// Rute spesifik untuk Task (update status saat di-drag & drop)
	protected.Patch("/tasks/:task_id/status", taskHandler.UpdateTaskStatus)
	protected.Put("/tasks/:task_id", taskHandler.UpdateTaskDetails)
	protected.Delete("/tasks/:task_id", taskHandler.DeleteTask)

	protected.Get("/analytics", analyticsHandler.GetDashboardStats)

	// Endpoint untuk mengetes apakah token valid dan mengambil user_id dari context
	protected.Get("/me", func(c *fiber.Ctx) error {
		// Mengambil user_id yang disisipkan oleh middleware tadi
		userID := c.Locals("user_id")
		
		return c.JSON(fiber.Map{
			"message": "Kamu berhasil melewati middleware!",
			"user_id": userID,
		})
	})
}

// # Ganti <TOKEN_KAMU_DISINI> dengan token aslimu
// curl -X POST http://localhost:8080/api/workspaces \
//      -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3NzI0Mzk4MTIsInVzZXJfaWQiOiJhNzBhM2U0MC1lMmQwLTRhOGYtYTJmOS01Y2E4ZmI3NWQ5MjcifQ.vnlHWQeDEl6JNb8UWMntBDIEnS1WRFnY_ZUWeW5Xufs" \
//      -H "Content-Type: application/json" \
//      -d '{"name": "Tim Developer Alpha"}'
