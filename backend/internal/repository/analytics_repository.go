package repository

import (
	"database/sql"
	"github.com/aknafff07/saas-project-management/backend/internal/models"
)

type AnalyticsRepository struct {
	DB *sql.DB
}

func NewAnalyticsRepository(db *sql.DB) *AnalyticsRepository {
	return &AnalyticsRepository{DB: db}
}

// GetDashboardStats mengekstrak ringkasan metrik untuk user tertentu
func (r *AnalyticsRepository) GetDashboardStats(userID string) (*models.AnalyticsDashboardData, error) {
	stats := &models.AnalyticsDashboardData{}

	// 1. Hitung Total Workspace (di mana user menjadi member)
	err := r.DB.QueryRow(`SELECT COUNT(*) FROM workspace_members WHERE user_id = $1`, userID).Scan(&stats.TotalWorkspaces)
	if err != nil { return nil, err }

	// 2. Hitung Total Project
	err = r.DB.QueryRow(`
		SELECT COUNT(p.id) 
		FROM projects p 
		JOIN workspace_members wm ON p.workspace_id = wm.workspace_id 
		WHERE wm.user_id = $1
	`, userID).Scan(&stats.TotalProjects)
	if err != nil { return nil, err }

	// 3. Hitung Total Task
	err = r.DB.QueryRow(`
		SELECT COUNT(t.id) 
		FROM tasks t 
		JOIN projects p ON t.project_id = p.id 
		JOIN workspace_members wm ON p.workspace_id = wm.workspace_id 
		WHERE wm.user_id = $1
	`, userID).Scan(&stats.TotalTasks)
	if err != nil { return nil, err }

	// 4. Hitung Distribusi Status Task (GROUP BY)
	rows, err := r.DB.Query(`
		SELECT t.status, COUNT(t.id) 
		FROM tasks t 
		JOIN projects p ON t.project_id = p.id 
		JOIN workspace_members wm ON p.workspace_id = wm.workspace_id 
		WHERE wm.user_id = $1 
		GROUP BY t.status
	`, userID)
	if err != nil { return nil, err }
	defer rows.Close()

	for rows.Next() {
		var st models.TaskStatusCount
		if err := rows.Scan(&st.Status, &st.Count); err != nil {
			return nil, err
		}
		stats.TaskStatusStats = append(stats.TaskStatusStats, st)
	}

	// Jika tidak ada task sama sekali, inisialisasi array kosong agar JSON tidak null
	if stats.TaskStatusStats == nil {
		stats.TaskStatusStats = []models.TaskStatusCount{}
	}

	return stats, nil
}