package com.taskmanager.service;

import com.taskmanager.dto.request.ProjectRequest;
import com.taskmanager.dto.response.ProjectResponse;
import com.taskmanager.entity.Project;
import com.taskmanager.entity.Role;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.ProjectRepository;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import com.taskmanager.service.impl.ProjectServiceImpl;
import com.taskmanager.service.impl.UserServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private UserServiceImpl userService;

    @InjectMocks
    private ProjectServiceImpl projectService;

    private Project testProject;
    private User testManager;

    @BeforeEach
    void setUp() {
        testManager = User.builder()
                .id(1L)
                .username("manager")
                .email("manager@example.com")
                .role(Role.ROLE_MANAGER)
                .enabled(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        testProject = Project.builder()
                .id(1L)
                .name("Test Project")
                .description("A test project")
                .active(true)
                .manager(testManager)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    @Test
    void getAllProjects_ShouldReturnAllProjects() {
        when(projectRepository.findAll()).thenReturn(List.of(testProject));
        when(taskRepository.countByProjectId(1L)).thenReturn(5L);
        when(taskRepository.countByProjectIdAndStatus(anyLong(), any())).thenReturn(2L);

        List<ProjectResponse> result = projectService.getAllProjects();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Test Project");
        assertThat(result.get(0).getTaskCount()).isEqualTo(5L);
    }

    @Test
    void getProjectById_WhenExists_ShouldReturnProject() {
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(taskRepository.countByProjectId(1L)).thenReturn(3L);
        when(taskRepository.countByProjectIdAndStatus(anyLong(), any())).thenReturn(1L);

        ProjectResponse result = projectService.getProjectById(1L);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.isActive()).isTrue();
    }

    @Test
    void getProjectById_WhenNotFound_ShouldThrowException() {
        when(projectRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> projectService.getProjectById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void createProject_WithValidData_ShouldCreateProject() {
        ProjectRequest request = new ProjectRequest();
        request.setName("New Project");
        request.setDescription("New description");
        request.setManagerId(1L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(testManager));
        when(projectRepository.save(any(Project.class))).thenReturn(testProject);
        when(taskRepository.countByProjectId(anyLong())).thenReturn(0L);
        when(taskRepository.countByProjectIdAndStatus(anyLong(), any())).thenReturn(0L);

        ProjectResponse result = projectService.createProject(request);

        assertThat(result).isNotNull();
        verify(projectRepository).save(any(Project.class));
    }

    @Test
    void createProject_WithoutManager_ShouldCreateWithoutManager() {
        ProjectRequest request = new ProjectRequest();
        request.setName("New Project");

        Project projectNoManager = Project.builder()
                .id(2L)
                .name("New Project")
                .active(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        when(projectRepository.save(any(Project.class))).thenReturn(projectNoManager);
        when(taskRepository.countByProjectId(anyLong())).thenReturn(0L);
        when(taskRepository.countByProjectIdAndStatus(anyLong(), any())).thenReturn(0L);

        ProjectResponse result = projectService.createProject(request);

        assertThat(result).isNotNull();
        assertThat(result.getManager()).isNull();
        verify(userRepository, never()).findById(any());
    }

    @Test
    void toggleProjectStatus_ShouldFlipActiveFlag() {
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(projectRepository.save(any(Project.class))).thenReturn(testProject);
        when(taskRepository.countByProjectId(anyLong())).thenReturn(0L);
        when(taskRepository.countByProjectIdAndStatus(anyLong(), any())).thenReturn(0L);

        projectService.toggleProjectStatus(1L);

        verify(projectRepository).save(argThat(p -> !p.isActive()));
    }

    @Test
    void deleteProject_WhenExists_ShouldDelete() {
        when(projectRepository.existsById(1L)).thenReturn(true);
        doNothing().when(projectRepository).deleteById(1L);

        assertThatCode(() -> projectService.deleteProject(1L)).doesNotThrowAnyException();
        verify(projectRepository).deleteById(1L);
    }

    @Test
    void deleteProject_WhenNotFound_ShouldThrowException() {
        when(projectRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> projectService.deleteProject(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void searchProjects_ShouldCallRepository() {
        when(projectRepository.searchByKeyword("test")).thenReturn(List.of(testProject));
        when(taskRepository.countByProjectId(anyLong())).thenReturn(0L);
        when(taskRepository.countByProjectIdAndStatus(anyLong(), any())).thenReturn(0L);

        List<ProjectResponse> result = projectService.searchProjects("test");

        assertThat(result).hasSize(1);
        verify(projectRepository).searchByKeyword("test");
    }
}
