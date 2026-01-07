package com.example.springsocial.payload.report;

import lombok.Data;

import java.time.LocalDate;
import java.util.Map;

@Data
public class RevenueReport {
    private Map<LocalDate, Double> weeklyRevenue; // Doanh thu theo tuần
    private Map<LocalDate, Double> monthlyRevenue; // Doanh thu theo tháng
    private Map<Integer, Double> yearlyRevenue; // Doanh thu theo năm
}
