package services

import (
	"github.com/aknafff07/saas-project-management/backend/internal/models"
	"github.com/aknafff07/saas-project-management/backend/internal/repository"
)

type WorkspaceService struct {
	WorkspaceRepo *repository.WorkspaceRepository
}

func NewWorkspaceService(repo *repository.WorkspaceRepository) *WorkspaceService {
	return &WorkspaceService{WorkspaceRepo: repo}
}

func (s *WorkspaceService) CreateWorkspace(req *models.CreateWorkspaceRequest, userID string) (*models.Workspace, error) {
	workspace := &models.Workspace{
		Name:    req.Name,
		OwnerID: userID,
	}

	err := s.WorkspaceRepo.CreateWorkspace(workspace)
	if err != nil {
		return nil, err
	}

	return workspace, nil
}

func (s *WorkspaceService) GetUserWorkspaces(userID string) ([]models.Workspace, error) {
	return s.WorkspaceRepo.GetWorkspacesByUserID(userID)
}

func (s *WorkspaceService) UpdateWorkspace(workspaceID string, ownerID string, req *models.UpdateWorkspaceRequest) error {
	return s.WorkspaceRepo.UpdateWorkspace(workspaceID, ownerID, req.Name)
}

func (s *WorkspaceService) DeleteWorkspace(workspaceID string, ownerID string) error {
	return s.WorkspaceRepo.DeleteWorkspace(workspaceID, ownerID)
}