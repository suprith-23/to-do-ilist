package com.example.todo.service.impl;

import com.example.todo.dto.TaskRequest;
import com.example.todo.entity.Task;
import com.example.todo.exception.ResourceNotFoundException;
import com.example.todo.repository.TaskRepository;
import com.example.todo.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @Override
    public Task getTaskById(Long id) {
        return findTaskById(id);
    }

    @Override
    public Task createTask(TaskRequest taskRequest) {
        Task task = Task.builder()
                .title(normalizeTitle(taskRequest.getTitle()))
                .description(normalizeDescription(taskRequest.getDescription()))
                .completed(Boolean.TRUE.equals(taskRequest.getCompleted()))
                .build();

        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Long id, TaskRequest taskRequest) {
        Task existingTask = findTaskById(id);
        existingTask.setTitle(normalizeTitle(taskRequest.getTitle()));
        existingTask.setDescription(normalizeDescription(taskRequest.getDescription()));

        if (taskRequest.getCompleted() != null) {
            existingTask.setCompleted(taskRequest.getCompleted());
        }

        return taskRepository.save(existingTask);
    }

    @Override
    public void deleteTask(Long id) {
        Task task = findTaskById(id);
        taskRepository.delete(task);
    }

    @Override
    public Task markTaskAsCompleted(Long id) {
        Task task = findTaskById(id);
        task.setCompleted(true);
        return taskRepository.save(task);
    }

    private Task findTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
    }

    private String normalizeTitle(String title) {
        return title.trim();
    }

    private String normalizeDescription(String description) {
        if (description == null) {
            return null;
        }

        String trimmedDescription = description.trim();
        return trimmedDescription.isEmpty() ? null : trimmedDescription;
    }
}

