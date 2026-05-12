package com.example.todo.service;

import com.example.todo.dto.TaskRequest;
import com.example.todo.entity.Task;

import java.util.List;

public interface TaskService {

    List<Task> getAllTasks();

    Task getTaskById(Long id);

    Task createTask(TaskRequest taskRequest);

    Task updateTask(Long id, TaskRequest taskRequest);

    void deleteTask(Long id);

    Task markTaskAsCompleted(Long id);
}

