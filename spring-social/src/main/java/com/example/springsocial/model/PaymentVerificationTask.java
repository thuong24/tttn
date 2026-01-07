package com.example.springsocial.model;

import com.example.springsocial.payload.order.OrderDTO;

import lombok.Data;

@Data
public class PaymentVerificationTask {
    private String taskId;
    private String orderCode;
    private Long userId;
    private String status;
    private String message;
    private OrderDTO data;
    private long createdAt;
    private long lastCheckedAt;

    public PaymentVerificationTask(String taskId, String orderCode) {
        this.taskId = taskId;
        this.orderCode = orderCode;
        this.status = "PENDING";
        this.message = ""; // Khởi tạo message mặc định
        this.createdAt = System.currentTimeMillis();
        this.lastCheckedAt = this.createdAt;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}