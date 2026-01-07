package com.example.springsocial.model;

public enum OrderStatus {
    PENDING_CONFIRMATION("Đang chờ xác nhận"),
    PROCESSING("Đang xử lý"),
    SHIPPED("Đang giao hàng"),
    DELIVERED("Đã giao"),
    CANCELLED("Đã hủy"),
    RETURNED("Đã hoàn tiền"),
    RETURN_REQUESTED("Trả hàng"),
    RETURNPED("Đã nhận hàng trả");

    private final String displayName;

    OrderStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}