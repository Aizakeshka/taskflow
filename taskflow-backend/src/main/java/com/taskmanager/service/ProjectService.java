package com.taskmanager.service;

import com.taskmanager.dto.request.ProjectRequest;
import com.taskmanager.dto.response.ProjectResponse;

import java.util.List;

public interface ProjectService {
    List<ProjectResponse> getAllProjects();
    ProjectResponse getProjectById(Long id);
    ProjectResponse createProject(ProjectRequest request);
    ProjectResponse updateProject(Long id, ProjectRequest request);
    void deleteProject(Long id);
    List<ProjectResponse> getActiveProjects();
    List<ProjectResponse> getProjectsByManager(Long managerId);
    List<ProjectResponse> searchProjects(String keyword);
    ProjectResponse toggleProjectStatus(Long id);
}
