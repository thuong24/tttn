package com.example.springsocial.payload.report;

import lombok.Data;

@Data
public class UserStats {
    private long totalUsers; // Tổng số người dùng
    private long newUsersLast30Days; // Người dùng mới trong 30 ngày qua
}
