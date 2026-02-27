package services

import (
	"github.com/aknafff07/saas-project-management/backend/internal/models"
	"github.com/aknafff07/saas-project-management/backend/internal/repository"
)

type AnalyticsService struct {
	AnalyticsRepo *repository.AnalyticsRepository
}

func NewAnalyticsService(repo *repository.AnalyticsRepository) *AnalyticsService {
	return &AnalyticsService{AnalyticsRepo: repo}
}

func (s *AnalyticsService) GetDashboardStats(userID string) (*models.AnalyticsDashboardData, error) {
	return s.AnalyticsRepo.GetDashboardStats(userID)
}