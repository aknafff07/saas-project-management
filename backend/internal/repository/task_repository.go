package repository

import (
	"database/sql"
	"errors"
	"github.com/aknafff07/saas-project-management/backend/internal/models"
)

type TaskRepository struct {
	DB *sql.DB
}

func NewTaskRepository(db *sql.DB) *TaskRepository {
	return &TaskRepository{DB: db}
}

func (r *TaskRepository) CreateTask(task *models.Task) error {
	query := `INSERT INTO tasks (project_id, title, description, status, due_date) 
			  VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at, updated_at`
	return r.DB.QueryRow(query, task.ProjectID, task.Title, task.Description, task.Status, task.DueDate).
		Scan(&task.ID, &task.CreatedAt, &task.UpdatedAt)
}

func (r *TaskRepository) GetTasksByProject(projectID string) ([]models.Task, error) {
	query := `SELECT id, project_id, title, description, status, due_date, created_at, updated_at 
			  FROM tasks WHERE project_id = $1 ORDER BY created_at ASC`
	rows, err := r.DB.Query(query, projectID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tasks []models.Task
	for rows.Next() {
		var t models.Task
		if err := rows.Scan(&t.ID, &t.ProjectID, &t.Title, &t.Description, &t.Status, &t.DueDate, &t.CreatedAt, &t.UpdatedAt); err != nil {
			return nil, err
		}
		tasks = append(tasks, t)
	}
	return tasks, nil
}

func (r *TaskRepository) UpdateTaskStatus(taskID string, status string) error {
	query := `UPDATE tasks SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`
	_, err := r.DB.Exec(query, status, taskID)
	return err
}

// UpdateTaskDetails memperbarui judul, deskripsi, dan tenggat waktu task
func (r *TaskRepository) UpdateTaskDetails(taskID string, title string, description string, dueDate *string) error {
	query := `UPDATE tasks SET title = $1, description = $2, due_date = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4`
	res, err := r.DB.Exec(query, title, description, dueDate, taskID)
	if err != nil {
		return err
	}

	rowsAffected, _ := res.RowsAffected()
	if rowsAffected == 0 {
		return errors.New("task tidak ditemukan")
	}
	return nil
}

// DeleteTask menghapus task secara permanen
func (r *TaskRepository) DeleteTask(taskID string) error {
	query := `DELETE FROM tasks WHERE id = $1`
	res, err := r.DB.Exec(query, taskID)
	if err != nil {
		return err
	}

	rowsAffected, _ := res.RowsAffected()
	if rowsAffected == 0 {
		return errors.New("task tidak ditemukan")
	}
	return nil
}