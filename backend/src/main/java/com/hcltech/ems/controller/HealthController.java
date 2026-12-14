package com.hcltech.ems.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    @GetMapping("/")
    public Map<String, Object> root() {
        return Map.of(
                "application", "Employee Management System",
                "status", "UP",
                "port", 8082,
                "endpoints", Map.of(
                        "health", "/api/health",
                        "employees", "/api/employees"
                ),
                "message", "Spring Boot REST API is running. Access the frontend to use the management dashboard."
        );
    }

    @GetMapping("/api/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "application", "Employee Management System");
    }
}
