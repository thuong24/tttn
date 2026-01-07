package com.example.springsocial.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.springsocial.model.Notification;
import com.example.springsocial.repository.NotificationRepository;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    public void sendNotification(Long userId, String title, String body) {
        Notification notification = new Notification(userId, title, body);
        notificationRepository.save(notification);
    }
}