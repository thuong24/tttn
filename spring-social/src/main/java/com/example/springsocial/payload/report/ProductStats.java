package com.example.springsocial.payload.report;

import java.util.Map;

import lombok.Data;

@Data
public class ProductStats {
    private long totalProducts; // Tổng số sản phẩm
    private Map<String, Long> topSellingProducts; // Top 5 sản phẩm bán chạy
}