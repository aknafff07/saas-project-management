package services

import (
	"github.com/aknafff07/saas-project-management/backend/internal/models"
	"github.com/aknafff07/saas-project-management/backend/internal/repository"
)

type TaskService struct {
	TaskRepo *repository.TaskRepository
}

func NewTaskService(repo *repository.TaskRepository) *TaskService {
	return &TaskService{TaskRepo: repo}
}

func (s *TaskService) CreateTask(req *models.CreateTaskRequest, projectID string) (*models.Task, error) {
	task := &models.Task{
		ProjectID:   projectID,
		Title:       req.Title,
		Description: req.Description,
		Status:      "todo", // Status default
		DueDate:     req.DueDate,
	}
	err := s.TaskRepo.CreateTask(task)
	return task, err
}

func (s *TaskService) GetTasks(projectID string) ([]models.Task, error) {
	return s.TaskRepo.GetTasksByProject(projectID)
}

func (s *TaskService) UpdateStatus(taskID string, req *models.UpdateTaskStatusRequest) error {
	return s.TaskRepo.UpdateTaskStatus(taskID, req.Status)
}

func (s *TaskService) UpdateTaskDetails(taskID string, req *models.UpdateTaskDetailsRequest) error {
	return s.TaskRepo.UpdateTaskDetails(taskID, req.Title, req.Description, req.DueDate)
}

func (s *TaskService) DeleteTask(taskID string) error {
	return s.TaskRepo.DeleteTask(taskID)
}