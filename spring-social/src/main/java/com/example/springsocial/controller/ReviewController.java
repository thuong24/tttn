package com.example.springsocial.controller;

import com.example.springsocial.model.Review;
import com.example.springsocial.payload.review.ReviewDTO;
import com.example.springsocial.repository.UserRepository;
import com.example.springsocial.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ReviewController {
    @Autowired
    private ReviewService reviewService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/products/{productId}/reviews")
    public ResponseEntity<List<Review>> getReviewsByProduct(@PathVariable Long productId) {
        List<Review> reviews = reviewService.getReviewsByProductId(productId);
        return ResponseEntity.ok(reviews);
    }

    @PostMapping(value = "/reviews", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> createReview(@RequestBody ReviewDTO reviewDTO) {
        Review createdReview = reviewService.createReview(reviewDTO);
        Map<String, Object> response = new HashMap<>();
        response.put("review", createdReview);
        response.put("accumulate", reviewDTO.getUser().getId() != null ? userRepository.findById(reviewDTO.getUser().getId()).get().getAccumulate() : 0);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/reviews/{id}")
    public ResponseEntity<Review> updateReview(@PathVariable Long id, @RequestBody Review review) {
        Review updatedReview = reviewService.updateReview(id, review);
        return ResponseEntity.ok(updatedReview);
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<String> deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return ResponseEntity.ok("Review deleted successfully");
    }

    @PostMapping("/reviews/{reviewId}/like")
    public ResponseEntity<Map<String, Object>> toggleLike(@PathVariable Long reviewId, @RequestParam Long userId) {
        reviewService.toggleLike(reviewId, userId);
        Long likeCount = reviewService.getLikeCount(reviewId);
        boolean liked = reviewService.isLikedByUser(reviewId, userId);
        Map<String, Object> response = new HashMap<>();
        response.put("likeCount", likeCount);
        response.put("liked", liked);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/review/{reviewId}/like-count")
    public ResponseEntity<Long> getLikeCount(@PathVariable Long reviewId) {
        Long likeCount = reviewService.getLikeCount(reviewId);
        return ResponseEntity.ok(likeCount);
    }

    @GetMapping("/review/{reviewId}/is-liked")
    public ResponseEntity<Map<String, Boolean>> isLikedByUser(@PathVariable Long reviewId, @RequestParam Long userId) {
        boolean liked = reviewService.isLikedByUser(reviewId, userId);
        Map<String, Boolean> response = new HashMap<>();
        response.put("liked", liked);
        return ResponseEntity.ok(response);
    }
}