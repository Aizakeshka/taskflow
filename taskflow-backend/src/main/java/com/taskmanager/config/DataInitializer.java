package com.taskmanager.config;

import com.taskmanager.entity.*;
import com.taskmanager.repository.ProjectRepository;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Data already initialized, skipping.");
            return;
        }

        log.info("Initializing demo data...");

        // ── Users ──────────────────────────────────────────────────────────────
        User admin = createUser("admin", "admin@taskflow.com", "Admin123!", "Super", "Admin", Role.ROLE_ADMIN);
        User manager1 = createUser("manager1", "manager1@taskflow.com", "Manager123!", "Alice", "Johnson", Role.ROLE_MANAGER);
        User manager2 = createUser("manager2", "manager2@taskflow.com", "Manager123!", "Bob", "Smith", Role.ROLE_MANAGER);
        User user1 = createUser("john_doe", "john@taskflow.com", "User123!", "John", "Doe", Role.ROLE_USER);
        User user2 = createUser("jane_doe", "jane@taskflow.com", "User123!", "Jane", "Doe", Role.ROLE_USER);
        User user3 = createUser("alex_k", "alex@taskflow.com", "User123!", "Alex", "Kim", Role.ROLE_USER);

        userRepository.saveAll(List.of(admin, manager1, manager2, user1, user2, user3));
        log.info("Created 6 users (1 admin, 2 managers, 3 users)");

        // ── Projects ───────────────────────────────────────────────────────────
        Project p1 = createProject("Website Redesign", "Full redesign of the company website with modern UI/UX", manager1);
        Project p2 = createProject("Mobile App v2", "Next-generation mobile application with new features", manager1);
        Project p3 = createProject("Data Pipeline", "Build ETL pipeline for business analytics", manager2);
        Project p4 = createProject("API Gateway", "Centralized API gateway for all microservices", manager2);

        projectRepository.saveAll(List.of(p1, p2, p3, p4));
        log.info("Created 4 projects");

        // ── Tasks ──────────────────────────────────────────────────────────────
        List<Task> tasks = List.of(
            // Website Redesign
            createTask("Design homepage mockup", "Create Figma mockup for new homepage", TaskStatus.DONE, TaskPriority.HIGH,
                LocalDate.now().minusDays(5), p1, manager1, user1),
            createTask("Implement navbar component", "Build responsive navbar with mobile menu", TaskStatus.IN_PROGRESS, TaskPriority.HIGH,
                LocalDate.now().plusDays(3), p1, manager1, user1),
            createTask("Write unit tests for UI", "Cover all new components with Jest tests", TaskStatus.TODO, TaskPriority.MEDIUM,
                LocalDate.now().plusDays(7), p1, manager1, user2),
            createTask("SEO audit and fixes", "Audit current SEO and implement improvements", TaskStatus.TODO, TaskPriority.LOW,
                LocalDate.now().plusDays(14), p1, manager1, null),

            // Mobile App v2
            createTask("Auth flow redesign", "New login/register screens with biometric support", TaskStatus.REVIEW, TaskPriority.CRITICAL,
                LocalDate.now().plusDays(1), p2, manager1, user2),
            createTask("Push notification setup", "Integrate FCM for Android and APNs for iOS", TaskStatus.IN_PROGRESS, TaskPriority.HIGH,
                LocalDate.now().plusDays(5), p2, manager1, user3),
            createTask("Offline mode support", "Cache data for offline usage using local DB", TaskStatus.TODO, TaskPriority.MEDIUM,
                LocalDate.now().plusDays(10), p2, manager1, user3),

            // Data Pipeline
            createTask("Set up Airflow DAGs", "Create DAGs for daily ETL jobs", TaskStatus.IN_PROGRESS, TaskPriority.HIGH,
                LocalDate.now().plusDays(2), p3, manager2, user1),
            createTask("Data validation layer", "Add schema validation and error alerting", TaskStatus.TODO, TaskPriority.MEDIUM,
                LocalDate.now().plusDays(8), p3, manager2, user2),
            createTask("Performance benchmarking", "Benchmark pipeline under 10M+ records load", TaskStatus.TODO, TaskPriority.LOW,
                LocalDate.now().plusDays(20), p3, manager2, null),

            // API Gateway
            createTask("Rate limiting implementation", "Implement per-client rate limiting with Redis", TaskStatus.DONE, TaskPriority.CRITICAL,
                LocalDate.now().minusDays(2), p4, manager2, user3),
            createTask("JWT middleware", "Centralize JWT validation at gateway level", TaskStatus.REVIEW, TaskPriority.HIGH,
                LocalDate.now().plusDays(1), p4, manager2, user1),
            createTask("API docs with Swagger", "Auto-generate OpenAPI docs for all routes", TaskStatus.TODO, TaskPriority.MEDIUM,
                LocalDate.now().plusDays(12), p4, manager2, user2)
        );

        taskRepository.saveAll(tasks);
        log.info("Created {} tasks", tasks.size());
        log.info("=== Demo data initialized successfully ===");
        log.info("Credentials:");
        log.info("  admin    / Admin123!   (ADMIN)");
        log.info("  manager1 / Manager123! (MANAGER)");
        log.info("  manager2 / Manager123! (MANAGER)");
        log.info("  john_doe / User123!    (USER)");
        log.info("  jane_doe / User123!    (USER)");
        log.info("  alex_k   / User123!    (USER)");
    }

    private User createUser(String username, String email, String password,
                            String firstName, String lastName, Role role) {
        return User.builder()
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(password))
                .firstName(firstName)
                .lastName(lastName)
                .role(role)
                .enabled(true)
                .build();
    }

    private Project createProject(String name, String description, User manager) {
        return Project.builder()
                .name(name)
                .description(description)
                .manager(manager)
                .active(true)
                .build();
    }

    private Task createTask(String title, String description, TaskStatus status,
                            TaskPriority priority, LocalDate dueDate,
                            Project project, User createdBy, User assignee) {
        Task.TaskBuilder builder = Task.builder()
                .title(title)
                .description(description)
                .status(status)
                .priority(priority)
                .dueDate(dueDate)
                .project(project)
                .createdBy(createdBy);
        if (assignee != null) builder.assignee(assignee);
        return builder.build();
    }
}
