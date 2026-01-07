package com.example.springsocial.controller;

import com.example.springsocial.model.Banner;
import com.example.springsocial.service.BannerService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class BannerController {

    @Autowired
    private BannerService bannerService;

    @GetMapping("/banners")
    public List<Banner> getBanners() {
        return bannerService.getAllBanners();
    }

    @GetMapping("/banners/{id}")
    public ResponseEntity<Banner> getBannerById(@PathVariable Long id) {
        Banner banner = bannerService.findById(id)
                .orElseThrow(() -> new RuntimeException("Banner not found with id: " + id));
        return ResponseEntity.ok(banner);
    }

    @PostMapping("/banner")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> createBanner(
            @RequestBody Map<String, String> request) {
        try {
            String imageUrl = request.get("image");
            if (imageUrl == null || imageUrl.isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("error", "Invalid input");
                errorResponse.put("message", "Image URL is required");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            Banner banner = bannerService.createBanner(imageUrl);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Banner created successfully");
            response.put("banner", banner);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to create banner");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PutMapping("/banner/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateBanner(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String imageUrl = request.get("image");
            if (imageUrl == null || imageUrl.isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("error", "Invalid input");
                errorResponse.put("message", "Image URL is required");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            Banner updatedBanner = bannerService.updateBanner(id, imageUrl);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Banner updated successfully");
            response.put("banner", updatedBanner);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to update banner");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @DeleteMapping("/banner/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteBanner(
            @PathVariable Long id) {
        try {
            bannerService.deleteBanner(id);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Banner deleted successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to delete banner");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}