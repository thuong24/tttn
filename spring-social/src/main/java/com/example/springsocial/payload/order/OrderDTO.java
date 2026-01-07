package com.example.springsocial.payload.order;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderDTO {
    private Long id;
    private Long userId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String customerAddress;
    
    private List<OrderItemDTO> orderItems;
    private Double totalPrice;
    private String orderCode;
    private String status;
    private LocalDateTime createdDate;
}