package com.mediqueue.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.mediqueue.entity.QueueEntry;
import com.mediqueue.service.QueueService;

@RestController
@RequestMapping("/api/queue")
@CrossOrigin("*")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @PostMapping
    public QueueEntry createQueueEntry(
            @RequestBody QueueEntry queueEntry) {

        return queueService.saveQueueEntry(queueEntry);
    }

    @PutMapping("/{id}/status")
    public QueueEntry updateQueueStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        
        return queueService.updateQueueStatus(id, status);
    }

    @GetMapping
    public List<QueueEntry> getAllQueueEntries() {

        return queueService.getAllQueueEntries();
    }
}