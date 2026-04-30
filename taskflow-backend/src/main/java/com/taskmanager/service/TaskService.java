package com.taskmanager.service;

import com.taskmanager.dto.request.TaskRequest;
import com.taskmanager.dto.response.TaskResponse;
import com.taskmanager.entity.TaskPriority;
import com.taskmanager.entity.TaskStatus;

import java.util.List;

public interface TaskService {
    List<TaskResponse> getAllTasks();
    TaskResponse getTaskById(Long id);
    TaskResponse createTask(TaskRequest request, String creatorUsername);
    TaskResponse updateTask(Long id, TaskRequest request);
    void deleteTask(Long id);
    List<TaskResponse> getTasksByProject(Long projectId);
    List<TaskResponse> getTasksByAssignee(Long assigneeId);
    List<TaskResponse> getTasksByStatus(TaskStatus status);
    List<TaskResponse> getTasksByPriority(TaskPriority priority);
    TaskResponse updateTaskStatus(Long id, TaskStatus status);
    TaskResponse assignTask(Long taskId, Long userId);
    List<TaskResponse> getOverdueTasks();
    List<TaskResponse> searchTasksInProject(Long projectId, String keyword);
    List<TaskResponse> getMyTasks(String username);
    TaskResponse completeTask(Long taskId, String username);
}
