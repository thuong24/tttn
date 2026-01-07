package com.example.springsocial.payload.report;

import lombok.Data;

@Data
public class CustomerSummary {
    private String name;
    private long orderCount;
    private double totalSpent;
}