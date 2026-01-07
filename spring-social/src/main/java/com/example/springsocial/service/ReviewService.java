package com.example.springsocial.service;

import com.example.springsocial.model.Review;
import com.example.springsocial.payload.review.ReviewDTO;

import java.util.List;

public interface ReviewService {
    List<Review> getReviewsByProductId(Long productId);
    Review createReview(ReviewDTO reviewDTO); // Sửa thành ReviewDTO
    Review updateReview(Long id, Review review);
    void deleteReview(Long id);
    void toggleLike(Long reviewId, Long userId); // Thêm/hủy like
    Long getLikeCount(Long reviewId); // Lấy số lượt thích
    boolean isLikedByUser(Long reviewId, Long userId);
}