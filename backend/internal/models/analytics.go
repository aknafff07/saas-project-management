package models

type TaskStatusCount struct {
	Status string `json:"status"`
	Count  int    `json:"count"`
}

type AnalyticsDashboardData struct {
	TotalWorkspaces int               `json:"total_workspaces"`
	TotalProjects   int               `json:"total_projects"`
	TotalTasks      int               `json:"total_tasks"`
	TaskStatusStats []TaskStatusCount `json:"task_status_stats"`
}