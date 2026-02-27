package models

import "time"

// User merepresentasikan tabel users di database
type User struct {
	ID           string    `json:"id"`
	Name         string    `json:"name"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"` // "-" memastikan password tidak pernah ikut terkirim ke frontend
	CreatedAt    time.Time `json:"created_at"`
}

// Format data yang diterima saat user Register
type RegisterRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

// Format data yang diterima saat user Login
type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}