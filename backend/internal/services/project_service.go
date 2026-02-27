package services

import (
	"github.com/aknafff07/saas-project-management/backend/internal/models"
	"github.com/aknafff07/saas-project-management/backend/internal/repository"
)

type ProjectService struct {
	ProjectRepo *repository.ProjectRepository
}

func NewProjectService(repo *repository.ProjectRepository) *ProjectService {
	return &ProjectService{ProjectRepo: repo}
}

func (s *ProjectService) CreateProject(req *models.CreateProjectRequest, workspaceID string) (*models.Project, error) {
	project := &models.Project{
		WorkspaceID: workspaceID,
		Name:        req.Name,
		Description: req.Description,
	}
	err := s.ProjectRepo.CreateProject(project)
	return project, err
}

func (s *ProjectService) GetProjects(workspaceID string) ([]models.Project, error) {
	return s.ProjectRepo.GetProjectsByWorkspace(workspaceID)
}

func (s *ProjectService) UpdateProject(projectID string, req *models.UpdateProjectRequest) error {
	return s.ProjectRepo.UpdateProject(projectID, req.Name, req.Description)
}

func (s *ProjectService) DeleteProject(projectID string) error {
	return s.ProjectRepo.DeleteProject(projectID)
}