package com.example.springsocial.payload.report;

import java.time.LocalDate;
import java.util.Map;

import lombok.Data;

@Data
public class ProfitReport {
    private Map<LocalDate, Double> weeklyProfit; // Lợi nhuận theo tuần
    private Map<LocalDate, Double> monthlyProfit; // Lợi nhuận theo tháng
    private Map<Integer, Double> yearlyProfit; // Lợi nhuận theo năm
}