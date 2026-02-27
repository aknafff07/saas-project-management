package main

import (
	"log"
	"os"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/aknafff07/saas-project-management/backend/internal/config"
	"github.com/aknafff07/saas-project-management/backend/internal/handlers"
	"github.com/aknafff07/saas-project-management/backend/internal/repository"
	"github.com/aknafff07/saas-project-management/backend/internal/routes"
	"github.com/aknafff07/saas-project-management/backend/internal/services"
)

func main() {
	config.ConnectDB()

	// Inisialisasi Auth Layer
	userRepo := repository.NewUserRepository(config.DB)
	authService := services.NewAuthService(userRepo)
	authHandler := handlers.NewAuthHandler(authService)

	// Inisialisasi Workspace Layer (BARU)
	workspaceRepo := repository.NewWorkspaceRepository(config.DB)
	workspaceService := services.NewWorkspaceService(workspaceRepo)
	workspaceHandler := handlers.NewWorkspaceHandler(workspaceService)

	// Inisialisasi Project Layer (BARU)
	projectRepo := repository.NewProjectRepository(config.DB)
	projectService := services.NewProjectService(projectRepo)
	projectHandler := handlers.NewProjectHandler(projectService)

	// Inisialisasi Task Layer (BARU)
	taskRepo := repository.NewTaskRepository(config.DB)
	taskService := services.NewTaskService(taskRepo)
	taskHandler := handlers.NewTaskHandler(taskService)

	// Inisialisasi Analytics Layer
	analyticsRepo := repository.NewAnalyticsRepository(config.DB)
	analyticsService := services.NewAnalyticsService(analyticsRepo)
	analyticsHandler := handlers.NewAnalyticsHandler(analyticsService)

	app := fiber.New()

	app.Use(cors.New(cors.Config{
		AllowOrigins: "http://localhost:5173", // URL frontend Vite kamu
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, HEAD, PUT, DELETE, PATCH",
	}))

	// Update pemanggilan SetupRoutes
	routes.SetupRoutes(app, authHandler, workspaceHandler, projectHandler, taskHandler, analyticsHandler)

	// 5. Menjalankan Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	
	log.Printf("Menjalankan server di port %s...", port)
	log.Fatal(app.Listen(":" + port))
}