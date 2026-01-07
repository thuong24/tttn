package com.example.springsocial.payload.report;

import lombok.Data;

@Data
public class OrderStats {
    private long totalOrders; // Tổng số đơn hàng
    private long ordersLast30Days; // Đơn hàng trong 30 ngày qua
    private double averageOrderValue; // Giá trị trung bình mỗi đơn hàng
}
