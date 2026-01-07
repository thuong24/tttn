package com.example.springsocial.payload.order;

import com.example.springsocial.model.OrderStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class OrderStatusHistoryDTO {
    private Long id;
    private Long orderId;
    private OrderStatus status;
    private LocalDateTime timestamp;
}