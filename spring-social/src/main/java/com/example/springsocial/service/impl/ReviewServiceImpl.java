package com.example.springsocial.service.impl;

import com.example.springsocial.model.Order;
import com.example.springsocial.model.OrderItem;
import com.example.springsocial.model.Product;
import com.example.springsocial.model.Review;
import com.example.springsocial.model.ReviewLike;
import com.example.springsocial.model.User;
import com.example.springsocial.payload.review.ReviewDTO;
import com.example.springsocial.repository.ReviewRepository;
import com.example.springsocial.repository.OrderItemRepository;
import com.example.springsocial.repository.OrderRepository;
import com.example.springsocial.repository.ProductRepository;
import com.example.springsocial.repository.ReviewLikeRepository;
import com.example.springsocial.repository.UserRepository;
import com.example.springsocial.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ReviewServiceImpl implements ReviewService {
    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private ReviewLikeRepository reviewLikeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private OrderItemRepository orderItemRepository;

    @Override
    public List<Review> getReviewsByProductId(Long productId) {
        return reviewRepository.findByProductId(productId);
    }

    @Override
    public Review createReview(ReviewDTO reviewDTO) {
        if (reviewDTO.getProduct() == null || reviewDTO.getProduct().getId() == null) {
            throw new IllegalArgumentException("Product ID must not be null");
        }
        if (reviewDTO.getUser() == null || reviewDTO.getUser().getId() == null) {
            throw new IllegalArgumentException("User ID must not be null");
        }

        Product product = productRepository.findById(reviewDTO.getProduct().getId())
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + reviewDTO.getProduct().getId()));
        User user = userRepository.findById(reviewDTO.getUser().getId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + reviewDTO.getUser().getId()));

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        review.setRating(reviewDTO.getRating());
        review.setComment(reviewDTO.getComment());
        review.setDate(LocalDateTime.now());

        Review savedReview = reviewRepository.save(review);

        product.getReviews().add(savedReview); // Thêm review mới vào danh sách reviews của product
        product.updateRating(); // Tính lại rating
        productRepository.save(product); // Lưu lại product để cập nhật rating vào database

        Long userId = reviewDTO.getUser().getId();
        List<Order> userOrders = orderRepository.findByUserId(userId); // Giả định có phương thức này
        for (Order order : userOrders) {
            Optional<OrderItem> orderItemOpt = orderItemRepository.findByOrderIdAndProductId(order.getId(), product.getId());
            orderItemOpt.ifPresent(orderItem -> {
                orderItem.setReviewed(true);
                orderItemRepository.save(orderItem);
            });
        }

        user.setAccumulate(user.getAccumulate() + 10L);
        userRepository.save(user);

        return savedReview;
    }

    @Override
    public Review updateReview(Long id, Review reviewDetails) {
        Review review = reviewRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        review.setRating(reviewDetails.getRating());
        review.setComment(reviewDetails.getComment());
        return reviewRepository.save(review);
    }

    @Override
    public void deleteReview(Long id) {
        Review review = reviewRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        reviewRepository.delete(review);
    }

    @Override
    public void toggleLike(Long reviewId, Long userId) {
        if (reviewLikeRepository.existsByReviewIdAndUserId(reviewId, userId)) {
            Optional<ReviewLike> existingLike = reviewLikeRepository.findByReviewIdAndUserId(reviewId, userId);
            existingLike.ifPresent(reviewLikeRepository::delete);
        } else {
            Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));
            User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
            ReviewLike newLike = new ReviewLike();
            newLike.setReview(review);
            newLike.setUser(user);
            reviewLikeRepository.save(newLike);
        }
    }

    @Override
    public Long getLikeCount(Long reviewId) {
        return reviewLikeRepository.countByReviewId(reviewId);
    }

    @Override
    public boolean isLikedByUser(Long reviewId, Long userId) {
        return reviewLikeRepository.existsByReviewIdAndUserId(reviewId, userId);
    }
}