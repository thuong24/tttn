package com.example.springsocial.payload.order;

import lombok.Data;

@Data
public class OrderItemDTO {
    private Long id;
    private String title;
    private String thumbnail;
    private Long productId;
    private Integer quantity;
    private Double price;
    private boolean isReviewed;
}