package com.example.springsocial.controller;

import com.example.springsocial.exception.ResourceNotFoundException;
import com.example.springsocial.model.AuthRole;
import com.example.springsocial.model.PasswordResetLog;
import com.example.springsocial.model.User;
import com.example.springsocial.repository.PasswordResetLogRepository;
import com.example.springsocial.repository.UserRepository;
import com.example.springsocial.security.CurrentUser;
import com.example.springsocial.security.UserPrincipal;
import com.example.springsocial.service.EmailService;
import com.example.springsocial.service.FileStorageService;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetLogRepository passwordResetLogRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @GetMapping("/user/me")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public User getCurrentUser(@CurrentUser UserPrincipal userPrincipal) {
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", userPrincipal.getId()));
    }

    @PutMapping("/user/update")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> updateUser(
            @CurrentUser UserPrincipal userPrincipal,
            @RequestBody Map<String, Object> updates) {
        try {
            User user = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", userPrincipal.getId()));

            // Cập nhật các trường nếu có trong request
            if (updates.containsKey("name")) {
                user.setName((String) updates.get("name"));
            }
            if (updates.containsKey("phone")) {
                user.setPhone((String) updates.get("phone"));
            }
            if (updates.containsKey("address")) {
                user.setAddress((String) updates.get("address"));
            }
            if (updates.containsKey("dateOfBirth")) {
                try {
                    // Parse dateOfBirth từ chuỗi (định dạng "yyyy-MM-dd")
                    String dateOfBirthStr = (String) updates.get("dateOfBirth");
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                    LocalDate dateOfBirth = LocalDate.parse(dateOfBirthStr, formatter);
                    user.setDateOfBirth(dateOfBirth);
                } catch (DateTimeParseException e) {
                    Map<String, String> errorResponse = new HashMap<>();
                    errorResponse.put("error", "Định dạng ngày không hợp lệ");
                    errorResponse.put("message", "Ngày sinh phải có định dạng yyyy-MM-dd (ví dụ: 1990-01-01)");
                    return ResponseEntity.badRequest().body(errorResponse);
                }
            }

            userRepository.save(user);
            Map<String, String> response = Map.of("message", "Cập nhật thông tin người dùng thành công!");
            return ResponseEntity.ok().body(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Không thể cập nhật thông tin người dùng");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/user/accumulate")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Long>> getUserAccumulate(@CurrentUser UserPrincipal userPrincipal) {
        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", userPrincipal.getId()));

        Map<String, Long> response = Map.of("accumulate", user.getAccumulate());
        return ResponseEntity.ok().body(response);
    }

    @PutMapping("/user/updateImage")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> updateUserImage(
            @CurrentUser UserPrincipal userPrincipal,
            @RequestParam("image") MultipartFile image) {

        try {
            User user = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", userPrincipal.getId()));

            String imageUrl = user.getImageUrl();
            if (imageUrl != null && !imageUrl.startsWith("http://") && !imageUrl.startsWith("https://")) {
                fileStorageService.deleteFile(imageUrl);
            }

            String fileName = fileStorageService.saveFile(image);
            if (fileName == null) {
                throw new RuntimeException("Không thể lưu tệp hình ảnh");
            }

            user.setImageUrl(fileName);
            userRepository.save(user);

            Map<String, String> response = Map.of(
                "message", "Cập nhật hình ảnh thành công!",
                "imageUrl", fileName
            );
            return ResponseEntity.ok().body(response);

        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> errorResponse = Map.of(
                "error", "Không thể cập nhật hình ảnh",
                "message", e.getMessage()
            );
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PutMapping("/user/change-password")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> changePassword(
            @CurrentUser UserPrincipal userPrincipal,
            @RequestBody Map<String, String> passwordData) {
        try {
            User user = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", userPrincipal.getId()));

            // Lấy mật khẩu cũ và mật khẩu mới từ request
            String oldPassword = passwordData.get("oldPassword");
            String newPassword = passwordData.get("newPassword");

            // Kiểm tra mật khẩu cũ
            if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Mật khẩu cũ không đúng");
                errorResponse.put("message", "Mật khẩu cũ bạn nhập không chính xác");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Kiểm tra mật khẩu mới (ví dụ: độ dài tối thiểu)
            if (newPassword == null || newPassword.length() < 6) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Mật khẩu mới không hợp lệ");
                errorResponse.put("message", "Mật khẩu mới phải có ít nhất 6 ký tự");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Mã hóa và cập nhật mật khẩu mới
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);

            Map<String, String> response = Map.of("message", "Đổi mật khẩu thành công!");
            return ResponseEntity.ok().body(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Không thể đổi mật khẩu");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/users/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            if (email == null || email.isEmpty()) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Email không hợp lệ");
                errorResponse.put("message", "Vui lòng cung cấp email để đặt lại mật khẩu");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "email", email));

            LocalDate today = LocalDate.now();
            LocalDateTime startOfDay = today.atStartOfDay();
            LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

            List<PasswordResetLog> resetLogs = passwordResetLogRepository.findByEmailAndResetTimeBetween(
                    email, startOfDay, endOfDay);

            if (resetLogs.size() >= 2) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Vượt quá giới hạn đặt lại mật khẩu");
                errorResponse.put("message", "Bạn chỉ có thể đặt lại mật khẩu tối đa 2 lần mỗi ngày. Vui lòng thử lại vào ngày mai.");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            if (!resetLogs.isEmpty()) {
                PasswordResetLog lastReset = resetLogs.get(resetLogs.size() - 1);
                LocalDateTime lastResetTime = lastReset.getResetTime();
                LocalDateTime now = LocalDateTime.now();

                long minutesBetween = Duration.between(lastResetTime, now).toMinutes();

                if (minutesBetween < 120) { // 120 phút = 2 tiếng
                    long remainingMinutes = 120 - minutesBetween;
                    Map<String, String> errorResponse = new HashMap<>();
                    errorResponse.put("error", "Chưa đủ thời gian để đặt lại mật khẩu");
                    errorResponse.put("message", "Bạn phải chờ " + remainingMinutes + " phút nữa để có thể đặt lại mật khẩu.");
                    return ResponseEntity.badRequest().body(errorResponse);
                }
            }

            String newPassword = generateRandomPassword(10);
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);

            PasswordResetLog resetLog = new PasswordResetLog(email, LocalDateTime.now());
            passwordResetLogRepository.save(resetLog);

            String subject = "Mật khẩu mới cho tài khoản của bạn";
            String body = "Chào " + user.getName() + ",\n\n" +
                          "Mật khẩu mới của bạn là: " + newPassword + "\n" +
                          "Vui lòng đăng nhập và đổi mật khẩu ngay sau khi nhận được email này.\n\n" +
                          "Trân trọng,\nĐội ngũ hỗ trợ PNTShop!";
            emailService.sendEmail(user.getEmail(), subject, body);

            Map<String, String> response = Map.of("message", "Mật khẩu mới đã được gửi đến email của bạn!");
            return ResponseEntity.ok().body(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Không thể đặt lại mật khẩu");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
    
    @DeleteMapping("/user/delete")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(
            @CurrentUser UserPrincipal userPrincipal,
            @RequestBody Map<String, String> request) {
        try {
            User user = userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", userPrincipal.getId()));

            // Kiểm tra provider của tài khoản
            String provider = user.getProvider() != null ? user.getProvider().name() : null;
            boolean isLocalAccount = provider == null || provider.equalsIgnoreCase("local");

            // Nếu là tài khoản local, yêu cầu nhập mật khẩu
            if (isLocalAccount) {
                String password = request.get("password");
                if (password == null || password.isEmpty()) {
                    Map<String, String> errorResponse = new HashMap<>();
                    errorResponse.put("error", "Mật khẩu không hợp lệ");
                    errorResponse.put("message", "Vui lòng cung cấp mật khẩu hiện tại để xác nhận xóa tài khoản");
                    return ResponseEntity.badRequest().body(errorResponse);
                }

                if (!passwordEncoder.matches(password, user.getPassword())) {
                    Map<String, String> errorResponse = new HashMap<>();
                    errorResponse.put("error", "Mật khẩu không đúng");
                    errorResponse.put("message", "Mật khẩu bạn nhập không chính xác");
                    return ResponseEntity.badRequest().body(errorResponse);
                }
            }

            // Xóa các bản ghi liên quan trong bảng password_reset_log
            List<PasswordResetLog> resetLogs = passwordResetLogRepository.findByEmailAndResetTimeBetween(
                    user.getEmail(), LocalDateTime.of(1970, 1, 1, 0, 0), LocalDateTime.now());
            if (!resetLogs.isEmpty()) {
                passwordResetLogRepository.deleteAll(resetLogs);
            }

            // Xóa hình ảnh của người dùng (nếu có)
            String imageUrl = user.getImageUrl();
            if (imageUrl != null && !imageUrl.startsWith("http://") && !imageUrl.startsWith("https://")) {
                fileStorageService.deleteFile(imageUrl);
            }

            // Gửi email thông báo trước khi xóa tài khoản
            String subject = "Tài khoản của bạn đã bị xóa";
            String body = "Chào " + user.getName() + ",\n\n" +
                          "Chúng tôi rất tiếc khi phải thông báo rằng tài khoản của bạn đã được xóa theo yêu cầu.\n" +
                          "Nếu bạn không thực hiện hành động này, vui lòng liên hệ với chúng tôi ngay lập tức qua email: nt.6924.thuong@gmail.com.\n\n" +
                          "Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi!\n" +
                          "Trân trọng,\nĐội ngũ hỗ trợ PNTShop!";
            emailService.sendEmail(user.getEmail(), subject, body);

            // Xóa tài khoản người dùng
            userRepository.delete(user);

            Map<String, String> response = Map.of("message", "Tài khoản của bạn đã được xóa thành công!");
            return ResponseEntity.ok().body(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Không thể xóa tài khoản");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> userDTOs = users.stream().map(user -> {
            Map<String, Object> userDTO = new HashMap<>();
            userDTO.put("id", user.getId());
            userDTO.put("email", user.getEmail());
            userDTO.put("name", user.getName());
            userDTO.put("phone", user.getPhone());
            userDTO.put("address", user.getAddress());
            userDTO.put("role", user.getRoles() != null ? user.getRoles().name() : "USER");
            return userDTO;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(userDTOs);
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUserByAdmin(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", id));

            if (updates.containsKey("email")) {
                user.setEmail((String) updates.get("email"));
            }
            if (updates.containsKey("name")) {
                user.setName((String) updates.get("name"));
            }
            if (updates.containsKey("phone")) {
                user.setPhone((String) updates.get("phone"));
            }
            if (updates.containsKey("address")) {
                user.setAddress((String) updates.get("address"));
            }
            if (updates.containsKey("role")) {
                String roleStr = (String) updates.get("role");
                try {
                    user.setRoles(AuthRole.valueOf(roleStr));
                } catch (IllegalArgumentException e) {
                    Map<String, String> errorResponse = new HashMap<>();
                    errorResponse.put("error", "Quyền không hợp lệ");
                    errorResponse.put("message", "Quyền phải là USER hoặc ADMIN");
                    return ResponseEntity.badRequest().body(errorResponse);
                }
            }
            if (updates.containsKey("password")) {
                String newPassword = (String) updates.get("password");
                if (newPassword != null && newPassword.length() >= 6) {
                    user.setPassword(passwordEncoder.encode(newPassword));
                } else {
                    Map<String, String> errorResponse = new HashMap<>();
                    errorResponse.put("error", "Mật khẩu không hợp lệ");
                    errorResponse.put("message", "Mật khẩu mới phải có ít nhất 6 ký tự");
                    return ResponseEntity.badRequest().body(errorResponse);
                }
            }

            userRepository.save(user);
            Map<String, String> response = Map.of("message", "Cập nhật thông tin người dùng thành công!");
            return ResponseEntity.ok().body(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Không thể cập nhật thông tin người dùng");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUserByAdmin(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "id", id));

            List<PasswordResetLog> resetLogs = passwordResetLogRepository.findByEmailAndResetTimeBetween(
                    user.getEmail(), LocalDateTime.of(1970, 1, 1, 0, 0), LocalDateTime.now());
            if (!resetLogs.isEmpty()) {
                passwordResetLogRepository.deleteAll(resetLogs);
            }

            String imageUrl = user.getImageUrl();
            if (imageUrl != null && !imageUrl.startsWith("http://") && !imageUrl.startsWith("https://")) {
                fileStorageService.deleteFile(imageUrl);
            }

            String subject = "Tài khoản của bạn đã bị xóa";
            String body = "Chào " + user.getName() + ",\n\n" +
                          "Chúng tôi rất tiếc khi phải thông báo rằng tài khoản của bạn đã được xóa bởi quản trị viên.\n" +
                          "Nếu bạn có thắc mắc, vui lòng liên hệ với chúng tôi qua email: nt.6924.thuong@gmail.com.\n\n" +
                          "Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi!\n" +
                          "Trân trọng,\nĐội ngũ hỗ trợ PNTShop!";
            emailService.sendEmail(user.getEmail(), subject, body);

            // Xóa tài khoản người dùng
            userRepository.delete(user);

            Map<String, String> response = Map.of("message", "Xóa người dùng thành công!");
            return ResponseEntity.ok().body(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Không thể xóa người dùng");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    private String generateRandomPassword(int length) {
        String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        Random random = new Random();
        StringBuilder password = new StringBuilder();
        for (int i = 0; i < length; i++) {
            password.append(characters.charAt(random.nextInt(characters.length())));
        }
        return password.toString();
    }
}