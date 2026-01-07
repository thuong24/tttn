package com.example.springsocial;

import com.example.springsocial.config.AppProperties;
import com.example.springsocial.model.AuthRole;
import com.example.springsocial.model.User;
import com.example.springsocial.repository.UserRepository;

import com.example.springsocial.model.AuthProvider;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties(AppProperties.class)
public class SpringSocialApplication {

	public static void main(String[] args) {
		SpringApplication.run(SpringSocialApplication.class, args);
	}

	@Bean
    CommandLineRunner initAdminUser(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Kiểm tra xem tài khoản admin đã tồn tại chưa
            String adminEmail = "admin@gmail.com";
            if (userRepository.findByEmail(adminEmail).isEmpty()) {
                User admin = new User();
                admin.setEmail(adminEmail);
                admin.setName("Admin");
                admin.setPassword(passwordEncoder.encode("admin"));
                admin.setPhone("1234567890");
                admin.setAddress(null);
                admin.setRoles(AuthRole.ADMIN);
                admin.setEmailVerified(false);
                admin.setProvider(AuthProvider.local);
                admin.setProviderId(null);
                userRepository.save(admin);
                System.out.println("Admin user created: " + adminEmail);
            } else {
                System.out.println("Admin user already exists: " + adminEmail);
            }
        };
    }
}
