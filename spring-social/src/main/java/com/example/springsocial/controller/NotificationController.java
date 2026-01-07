package com.example.springsocial.controller;

import com.example.springsocial.model.Notification;
import com.example.springsocial.model.User;
import com.example.springsocial.repository.NotificationRepository;
import com.example.springsocial.repository.UserRepository;
import com.example.springsocial.security.CurrentUser;
import com.example.springsocial.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<List<Notification>> getUserNotifications(
            @PathVariable Long userId,
            @CurrentUser UserPrincipal userPrincipal) {
        if (!userPrincipal.getId().equals(userId)) {
            return ResponseEntity.status(403).body(null);
        }
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/user/{userId}/unread")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<List<Notification>> getUnreadNotifications(
            @PathVariable Long userId,
            @CurrentUser UserPrincipal userPrincipal) {
        if (!userPrincipal.getId().equals(userId)) {
            return ResponseEntity.status(403).body(null);
        }
        List<Notification> notifications = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(notifications);
    }


    @PutMapping("/{notificationId}/read")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> markAsRead(
            @PathVariable Long notificationId,
            @CurrentUser UserPrincipal userPrincipal) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông báo"));

        if (!notification.getUserId().equals(userPrincipal.getId())) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Unauthorized");
            errorResponse.put("message", "Bạn không được phép đánh dấu thông báo này là đã đọc");
            return ResponseEntity.status(403).body(errorResponse);
        }

        notification.setRead(true);
        notificationRepository.save(notification);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Thông báo được đánh dấu là đã đọc");
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/user/{userId}/delete-all")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteAllNotifications(
            @PathVariable Long userId,
            @CurrentUser UserPrincipal userPrincipal) {
 
        if (!userPrincipal.getId().equals(userId)) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Unauthorized");
            errorResponse.put("message", "Bạn không được phép xóa thông báo cho người dùng này");
            return ResponseEntity.status(403).body(errorResponse);
        }

        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        if (notifications.isEmpty()) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Không tìm thấy thông báo nào để xóa");
            return ResponseEntity.ok(response);
        }

        notificationRepository.deleteAll(notifications);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Tất cả thông báo đã được xóa thành công");
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{notificationId}/delete")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteNotification(
            @PathVariable Long notificationId,
            @CurrentUser UserPrincipal userPrincipal) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông báo"));

        if (!notification.getUserId().equals(userPrincipal.getId())) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Unauthorized");
            errorResponse.put("message", "Bạn không được phép xóa thông báo này");
            return ResponseEntity.status(403).body(errorResponse);
        }

        notificationRepository.delete(notification);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Đã xóa thông báo thành công");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> sendNotificationToUser(
            @PathVariable Long userId,
            @RequestBody Map<String, String> request) {
        try {

            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

            String title = request.get("title");
            String body = request.get("body");

            if (title == null || title.isEmpty() || body == null || body.isEmpty()) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Invalid input");
                errorResponse.put("message", "Tiêu đề và nội dung là bắt buộc");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            Notification notification = new Notification();
            notification.setUserId(userId);
            notification.setTitle(title);
            notification.setBody(body);
            notification.setRead(false);
            notification.setCreatedAt(LocalDateTime.now());

            notificationRepository.save(notification);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Thông báo đã được gửi thành công đến người dùng với id: " + userId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to send notification");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> sendNotificationToAllUsers(
            @RequestBody Map<String, String> request) {
        try {
            String title = request.get("title");
            String body = request.get("body");

            if (title == null || title.isEmpty() || body == null || body.isEmpty()) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Invalid input");
                errorResponse.put("message", "Tiêu đề và nội dung là bắt buộc");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            List<User> users = userRepository.findAll();
            if (users.isEmpty()) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Không tìm thấy người dùng nào gửi thông báo");
                return ResponseEntity.ok(response);
            }

            for (User user : users) {
                Notification notification = new Notification();
                notification.setUserId(user.getId());
                notification.setTitle(title);
                notification.setBody(body);
                notification.setRead(false);
                notification.setCreatedAt(LocalDateTime.now());
                notificationRepository.save(notification);
            }

            Map<String, String> response = new HashMap<>();
            response.put("message", "Thông báo đã được gửi thành công đến tất cả người dùng (" + users.size() + " người dùng)");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to send notification");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}