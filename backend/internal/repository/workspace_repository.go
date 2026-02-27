package repository

import (
	"database/sql"
	"errors"
	"github.com/aknafff07/saas-project-management/backend/internal/models" // Sesuaikan nama module
)

type WorkspaceRepository struct {
	DB *sql.DB
}

func NewWorkspaceRepository(db *sql.DB) *WorkspaceRepository {
	return &WorkspaceRepository{DB: db}
}

// CreateWorkspace membuat workspace dan otomatis menambahkan owner sebagai member admin
func (r *WorkspaceRepository) CreateWorkspace(workspace *models.Workspace) error {
	// Memulai Database Transaction
	tx, err := r.DB.Begin()
	if err != nil {
		return err
	}
	
	// Pastikan transaction di-rollback jika terjadi panic atau error sebelum di-commit
	defer tx.Rollback()

	// 1. Insert ke tabel workspaces
	queryWorkspace := `INSERT INTO workspaces (name, owner_id) VALUES ($1, $2) RETURNING id, created_at`
	err = tx.QueryRow(queryWorkspace, workspace.Name, workspace.OwnerID).Scan(&workspace.ID, &workspace.CreatedAt)
	if err != nil {
		return err
	}

	// 2. Insert ke tabel workspace_members
	queryMember := `INSERT INTO workspace_members (workspace_id, user_id, role) VALUES ($1, $2, 'admin')`
	_, err = tx.Exec(queryMember, workspace.ID, workspace.OwnerID)
	if err != nil {
		return err
	}

	// Jika kedua query di atas sukses, Commit (simpan permanen) perubahannya
	return tx.Commit()
}

// GetWorkspacesByUserID mengambil semua workspace di mana user menjadi member/admin
func (r *WorkspaceRepository) GetWorkspacesByUserID(userID string) ([]models.Workspace, error) {
	query := `
		SELECT w.id, w.name, w.owner_id, w.created_at
		FROM workspaces w
		JOIN workspace_members wm ON w.id = wm.workspace_id
		WHERE wm.user_id = $1
		ORDER BY w.created_at DESC
	`
	rows, err := r.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var workspaces []models.Workspace
	for rows.Next() {
		var w models.Workspace
		if err := rows.Scan(&w.ID, &w.Name, &w.OwnerID, &w.CreatedAt); err != nil {
			return nil, err
		}
		workspaces = append(workspaces, w)
	}
	
	return workspaces, nil
}

// UpdateWorkspace memperbarui nama workspace (Hanya jika user adalah pemiliknya)
func (r *WorkspaceRepository) UpdateWorkspace(workspaceID string, ownerID string, newName string) error {
	query := `UPDATE workspaces SET name = $1 WHERE id = $2 AND owner_id = $3`
	res, err := r.DB.Exec(query, newName, workspaceID, ownerID)
	if err != nil {
		return err
	}
	
	rowsAffected, _ := res.RowsAffected()
	if rowsAffected == 0 {
		return errors.New("workspace tidak ditemukan atau akses ditolak")
	}
	return nil
}

// DeleteWorkspace menghapus workspace secara permanen (Cascade akan otomatis menghapus project & task di dalamnya)
func (r *WorkspaceRepository) DeleteWorkspace(workspaceID string, ownerID string) error {
	query := `DELETE FROM workspaces WHERE id = $1 AND owner_id = $2`
	res, err := r.DB.Exec(query, workspaceID, ownerID)
	if err != nil {
		return err
	}

	rowsAffected, _ := res.RowsAffected()
	if rowsAffected == 0 {
		return errors.New("workspace tidak ditemukan atau akses ditolak")
	}
	return nil
}