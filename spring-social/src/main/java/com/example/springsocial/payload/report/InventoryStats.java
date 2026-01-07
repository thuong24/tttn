package com.example.springsocial.payload.report;

import java.util.Map;

import lombok.Data;

@Data
public class InventoryStats {
    private Map<String, InventorySummary> inventorySummary; // Tỷ lệ tồn kho theo sản phẩm
}
