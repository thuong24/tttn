package com.example.springsocial.payload.review;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ReviewResponse {
    private Long id;
    private Long userId; // ID của người dùng viết đánh giá
    private String reviewerName; // Tên người dùng
    private Integer rating; // Điểm đánh giá (1-5)
    private String comment; // Nội dung bình luận    
    private String avatar;
    private LocalDateTime date; // Thời gian bình luận
}