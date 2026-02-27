package models

import "time"

type Project struct {
	ID          string    `json:"id"`
	WorkspaceID string    `json:"workspace_id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
}

type CreateProjectRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

// Tambahkan di bagian bawah file
type UpdateProjectRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}