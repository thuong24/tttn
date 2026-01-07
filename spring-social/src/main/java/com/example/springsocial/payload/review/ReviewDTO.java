package com.example.springsocial.payload.review;

import lombok.Data;

@Data
public class ReviewDTO {
    private ProductIdDTO product;
    private UserIdDTO user;
    private Integer rating;
    private String comment;

    @Data
    public static class ProductIdDTO {
        private Long id;
    }

    @Data
    public static class UserIdDTO {
        private Long id;
    }
}