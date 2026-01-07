package com.example.springsocial.payload.report;

import java.util.Map;

import lombok.Data;

@Data
public class LoyalCustomerStats {
    private Map<String, CustomerSummary> topCustomers; // Top 5 khách hàng trung thành
}