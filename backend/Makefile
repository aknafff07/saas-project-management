# Memuat variabel dari .env
include .env

# Variabel URL Koneksi Database
DB_URL=postgresql://$(DB_USER):$(DB_PASSWORD)@$(DB_HOST):$(DB_PORT)/$(DB_NAME)?sslmode=$(DB_SSLMODE)

# Perintah untuk menjalankan server
server:
	go run cmd/api/main.go

# Perintah untuk menjalankan migrasi (membuat tabel)
migrateup:
	migrate -path db/migrations -database "$(DB_URL)" -verbose up

# Perintah untuk rollback migrasi (menghapus tabel)
migratedown:
	migrate -path db/migrations -database "$(DB_URL)" -verbose down

.PHONY: server migrateup migratedown