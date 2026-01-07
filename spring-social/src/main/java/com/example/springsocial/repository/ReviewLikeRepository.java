package com.example.springsocial.repository;

import com.example.springsocial.model.ReviewLike;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReviewLikeRepository extends JpaRepository<ReviewLike, Long> {
    Optional<ReviewLike> findByReviewIdAndUserId(Long reviewId, Long userId);
    Long countByReviewId(Long reviewId);
    boolean existsByReviewIdAndUserId(Long reviewId, Long userId); // Thêm phương thức này
}