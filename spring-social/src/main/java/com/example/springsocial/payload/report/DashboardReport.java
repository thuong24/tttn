package com.example.springsocial.payload.report;
import lombok.Data;

@Data
public class DashboardReport {
    private RevenueReport revenue;
    private UserStats userStats;
    private ProductStats productStats;
    private OrderStats orderStats;
    private CategoryRevenueStats categoryRevenue;
    private LoyalCustomerStats loyalCustomers;
    private ProfitReport profit;
    private InventoryStats inventory;

    public DashboardReport() {}

    public DashboardReport(RevenueReport revenue, UserStats userStats, ProductStats productStats,
                           OrderStats orderStats, CategoryRevenueStats categoryRevenue,
                           LoyalCustomerStats loyalCustomers, ProfitReport profit,
                           InventoryStats inventory) {
        this.revenue = revenue;
        this.userStats = userStats;
        this.productStats = productStats;
        this.orderStats = orderStats;
        this.categoryRevenue = categoryRevenue;
        this.loyalCustomers = loyalCustomers;
        this.profit = profit;
        this.inventory = inventory;
    }
}
