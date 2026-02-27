package repository

import (
	"database/sql"
	"errors"
	"github.com/aknafff07/saas-project-management/backend/internal/models"
)

type ProjectRepository struct {
	DB *sql.DB
}

func NewProjectRepository(db *sql.DB) *ProjectRepository {
	return &ProjectRepository{DB: db}
}

func (r *ProjectRepository) CreateProject(project *models.Project) error {
	query := `INSERT INTO projects (workspace_id, name, description) VALUES ($1, $2, $3) RETURNING id, created_at`
	err := r.DB.QueryRow(query, project.WorkspaceID, project.Name, project.Description).Scan(&project.ID, &project.CreatedAt)
	return err
}

func (r *ProjectRepository) GetProjectsByWorkspace(workspaceID string) ([]models.Project, error) {
	query := `SELECT id, workspace_id, name, description, created_at FROM projects WHERE workspace_id = $1 ORDER BY created_at DESC`
	rows, err := r.DB.Query(query, workspaceID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var projects []models.Project
	for rows.Next() {
		var p models.Project
		if err := rows.Scan(&p.ID, &p.WorkspaceID, &p.Name, &p.Description, &p.CreatedAt); err != nil {
			return nil, err
		}
		projects = append(projects, p)
	}
	return projects, nil
}

// UpdateProject memperbarui nama dan deskripsi project
func (r *ProjectRepository) UpdateProject(projectID string, name string, description string) error {
	query := `UPDATE projects SET name = $1, description = $2 WHERE id = $3`
	res, err := r.DB.Exec(query, name, description, projectID)
	if err != nil {
		return err
	}

	rowsAffected, _ := res.RowsAffected()
	if rowsAffected == 0 {
		return errors.New("project tidak ditemukan")
	}
	return nil
}

// DeleteProject menghapus project secara permanen (Task di dalamnya akan ikut terhapus karena Cascade)
func (r *ProjectRepository) DeleteProject(projectID string) error {
	query := `DELETE FROM projects WHERE id = $1`
	res, err := r.DB.Exec(query, projectID)
	if err != nil {
		return err
	}

	rowsAffected, _ := res.RowsAffected()
	if rowsAffected == 0 {
		return errors.New("project tidak ditemukan")
	}
	return nil
}