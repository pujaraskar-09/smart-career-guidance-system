package com.smartcareer.backend.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.Announcement;
import com.smartcareer.backend.repository.AnnouncementRepository;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementRepository announcementRepository;

    public AnnouncementController(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    @GetMapping
    public ResponseEntity<List<Announcement>> getAnnouncements() {
        return ResponseEntity.ok(announcementRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping
    public ResponseEntity<?> createAnnouncement(@RequestBody Map<String, String> payload) {
        String title = payload.get("title");
        String message = payload.get("message");
        String type = payload.get("type");
        String targetAudience = payload.get("targetAudience");
        String createdByName = payload.get("createdByName");

        if (title == null || title.trim().isEmpty() || message == null || message.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Title and message are required."));
        }

        Announcement announcement = new Announcement();
        announcement.setTitle(title.trim());
        announcement.setMessage(message.trim());
        announcement.setType(type != null && !type.trim().isEmpty() ? type.trim() : "General");
        announcement.setTargetAudience(targetAudience != null && !targetAudience.trim().isEmpty() ? targetAudience.trim() : "All Students");
        announcement.setCreatedByName(createdByName != null && !createdByName.trim().isEmpty() ? createdByName.trim() : "Administrator");
        announcement.setCreatedAt(LocalDateTime.now());

        Announcement saved = announcementRepository.save(announcement);
        return ResponseEntity.ok(saved);
    }
}
