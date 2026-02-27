# 🚀 SaaS Project Management (MVP)

A modern, full-stack Project Management and Kanban Board application designed for teams. This application features a multi-tenant architecture, allowing users to create isolated workspaces, manage projects, track tasks via interactive drag-and-drop boards, and view productivity analytics.

## ✨ Features

* **🔐 Authentication & Authorization:** Secure user registration and login using JWT.
* **🏢 Multi-Tenant Workspaces:** Users can create and manage isolated workspaces.
* **📁 Project Management:** Create, edit, and delete projects within specific workspaces.
* **📋 Interactive Kanban Board:** * Full CRUD operations for tasks.
    * Smooth drag-and-drop functionality to move tasks between statuses (To Do, In Progress, Done).
* **📊 Analytics Dashboard:** Real-time visual insights showing global statistics, task distribution (Pie Chart), and productivity metrics (Bar Chart).
* **📱 Responsive UI:** Clean, glassmorphism-inspired modern interface optimized for web.

## 🛠️ Tech Stack

**Backend**
* **Language:** Go (Golang)
* **Framework:** Fiber (Fast HTTP Web Framework)
* **Database:** PostgreSQL
* **Architecture:** Clean Architecture (Repository, Service, Handler layers)

**Frontend**
* **Framework:** React + Vite
* **Styling:** Tailwind CSS
* **State Management & Data Fetching:** TanStack Query (React Query)
* **Drag & Drop:** `@dnd-kit/core`
* **Charts:** Recharts
* **Icons:** Lucide React

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites
* [Go](https://golang.org/doc/install) (v1.20+)
* [Node.js](https://nodejs.org/) (v18+)
* [PostgreSQL](https://www.postgresql.org/)
