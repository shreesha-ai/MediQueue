package com.mediqueue.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/dashboard")
    public Map<String, String> dashboard() {

        Map<String, String> response = new HashMap<>();

        response.put("message", "Welcome to MediQueue Admin Dashboard");

        return response;
    }
}