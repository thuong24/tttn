package com.example.springsocial.payload.report;

import lombok.Data;

@Data
public class InventorySummary {
    private long stock; // Số lượng tồn kho
    private long sold; // Số lượng đã bán
    private double turnoverRate; // Tỷ lệ luân chuyển (sold / (stock + sold))
}