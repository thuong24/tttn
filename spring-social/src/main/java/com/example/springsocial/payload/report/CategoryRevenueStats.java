package com.example.springsocial.payload.report;

import lombok.Data;

import java.util.Map;

@Data
public class CategoryRevenueStats {
    private Map<String, Double> revenueByCategory; // Doanh thu theo danh mục
}