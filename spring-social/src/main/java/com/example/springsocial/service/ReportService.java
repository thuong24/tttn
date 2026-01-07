package com.example.springsocial.service;

import com.example.springsocial.model.Order;
import com.example.springsocial.model.OrderStatus;
import com.example.springsocial.model.Product;
import com.example.springsocial.model.User;
import com.example.springsocial.payload.report.*;
import com.example.springsocial.repository.OrderRepository;
import com.example.springsocial.repository.ProductRepository;
import com.example.springsocial.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.WeekFields;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    public DashboardReport getDashboardReport() {
        // Query tất cả dữ liệu một lần để tối ưu
        List<Order> allOrders = orderRepository.findAll();
        List<User> allUsers = userRepository.findAll();
        List<Product> allProducts = productRepository.findAll();

        // Tính toán các stats
        RevenueReport revenue = calculateRevenueReport(allOrders);
        UserStats userStats = calculateUserStats(allUsers);
        ProductStats productStats = calculateProductStats(allOrders, allProducts);
        OrderStats orderStats = calculateOrderStats(allOrders);
        CategoryRevenueStats categoryRevenue = calculateCategoryRevenueStats(allOrders);
        LoyalCustomerStats loyalCustomers = calculateLoyalCustomerStats(allOrders);
        ProfitReport profit = calculateProfitReport(allOrders);
        InventoryStats inventory = calculateInventoryStats(allOrders, allProducts);

        return new DashboardReport(revenue, userStats, productStats, orderStats, categoryRevenue, loyalCustomers, profit, inventory);
    }

    private RevenueReport calculateRevenueReport(List<Order> orders) {
        RevenueReport report = new RevenueReport();
        LocalDate now = LocalDate.now();
        Map<LocalDate, Double> weeklyRevenue = new TreeMap<>();
        Map<LocalDate, Double> monthlyRevenue = new TreeMap<>();
        Map<Integer, Double> yearlyRevenue = new TreeMap<>();

        orders.stream()
                .filter(order -> order.getStatus() == OrderStatus.DELIVERED)  // Chỉ tính đơn hoàn thành
                .forEach(order -> {
                    LocalDate orderDate = order.getCreatedDate().toLocalDate();
                    double price = order.getTotalPrice();

                    // Weekly
                    if (orderDate.isAfter(now.minusWeeks(52))) {
                        int weekOfYear = orderDate.get(WeekFields.ISO.weekOfYear());
                        LocalDate weekStart = orderDate.with(WeekFields.ISO.weekOfYear(), weekOfYear)
                                .with(WeekFields.ISO.dayOfWeek(), 1);
                        weeklyRevenue.merge(weekStart, price, Double::sum);
                    }

                    // Monthly
                    if (orderDate.isAfter(now.minusMonths(12))) {
                        LocalDate monthStart = orderDate.withDayOfMonth(1);
                        monthlyRevenue.merge(monthStart, price, Double::sum);
                    }

                    // Yearly
                    if (orderDate.getYear() >= now.getYear() - 4) {
                        yearlyRevenue.merge(orderDate.getYear(), price, Double::sum);
                    }
                });

        report.setWeeklyRevenue(weeklyRevenue);
        report.setMonthlyRevenue(monthlyRevenue);
        report.setYearlyRevenue(yearlyRevenue);
        return report;
    }

    private UserStats calculateUserStats(List<User> users) {
        UserStats stats = new UserStats();
        stats.setTotalUsers(users.size());
        LocalDate thirtyDaysAgo = LocalDate.now().minusDays(30);
        long newUsers = users.stream()
                .filter(user -> user.getCreatedAt().toLocalDate().isAfter(thirtyDaysAgo))
                .count();
        stats.setNewUsersLast30Days(newUsers);
        return stats;
    }

    private ProductStats calculateProductStats(List<Order> orders, List<Product> products) {
        ProductStats stats = new ProductStats();
        stats.setTotalProducts(products.size());

        Map<String, Long> productSales = new HashMap<>();
        orders.forEach(order -> order.getOrderItems().forEach(item -> {
            String title = item.getProduct().getTitle();
            productSales.merge(title, (long) item.getQuantity(), Long::sum);
        }));

        stats.setTopSellingProducts(productSales.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (e1, e2) -> e1, LinkedHashMap::new)));
        return stats;
    }

    private OrderStats calculateOrderStats(List<Order> orders) {
        OrderStats stats = new OrderStats();
        stats.setTotalOrders(orders.size());
        LocalDate thirtyDaysAgo = LocalDate.now().minusDays(30);
        long recentOrders = orders.stream()
                .filter(order -> order.getCreatedDate().toLocalDate().isAfter(thirtyDaysAgo))
                .count();
        stats.setOrdersLast30Days(recentOrders);
        stats.setAverageOrderValue(orders.stream().mapToDouble(Order::getTotalPrice).average().orElse(0.0));
        return stats;
    }

    private CategoryRevenueStats calculateCategoryRevenueStats(List<Order> orders) {
        CategoryRevenueStats stats = new CategoryRevenueStats();
        Map<String, Double> revenueByCategory = new HashMap<>();

        orders.forEach(order -> order.getOrderItems().forEach(item -> {
            Product product = item.getProduct();
            String category = product.getCategory() != null ? product.getCategory().getName() : "Uncategorized";
            double itemRevenue = item.getPrice() * item.getQuantity();
            revenueByCategory.merge(category, itemRevenue, Double::sum);
        }));

        stats.setRevenueByCategory(revenueByCategory);
        return stats;
    }

    private LoyalCustomerStats calculateLoyalCustomerStats(List<Order> orders) {
        LoyalCustomerStats stats = new LoyalCustomerStats();
        Map<Long, CustomerSummary> summaries = new HashMap<>();

        orders.forEach(order -> {
            User user = order.getUser();
            if (user != null) {
                CustomerSummary summary = summaries.computeIfAbsent(user.getId(), k -> {
                    CustomerSummary s = new CustomerSummary();
                    s.setName(user.getName());
                    return s;
                });
                summary.setOrderCount(summary.getOrderCount() + 1);
                summary.setTotalSpent(summary.getTotalSpent() + order.getTotalPrice());
            }
        });

        stats.setTopCustomers(summaries.values().stream()
                .sorted(Comparator.comparingDouble(CustomerSummary::getTotalSpent).reversed())
                .limit(10)
                .collect(Collectors.toMap(CustomerSummary::getName, s -> s, (e1, e2) -> e1, LinkedHashMap::new)));
        return stats;
    }

    private ProfitReport calculateProfitReport(List<Order> orders) {
        ProfitReport report = new ProfitReport();
        LocalDate now = LocalDate.now();
        Map<LocalDate, Double> weeklyProfit = new TreeMap<>();
        Map<LocalDate, Double> monthlyProfit = new TreeMap<>();
        Map<Integer, Double> yearlyProfit = new TreeMap<>();

        orders.stream()
                .filter(order -> order.getStatus() == OrderStatus.DELIVERED)
                .forEach(order -> {
                    LocalDate orderDate = order.getCreatedDate().toLocalDate();
                    double profit = order.getOrderItems().stream()
                            .mapToDouble(item -> {
                                Product p = item.getProduct();
                                double revenue = item.getPrice() * item.getQuantity();
                                double cost = (p.getImportPrice() != null ? p.getImportPrice() : 0.0) * item.getQuantity();
                                return revenue - cost;
                            })
                            .sum();

                    // Weekly
                    if (orderDate.isAfter(now.minusWeeks(52))) {
                        int weekOfYear = orderDate.get(WeekFields.ISO.weekOfYear());
                        LocalDate weekStart = orderDate.with(WeekFields.ISO.weekOfYear(), weekOfYear)
                                .with(WeekFields.ISO.dayOfWeek(), 1);
                        weeklyProfit.merge(weekStart, profit, Double::sum);
                    }

                    // Monthly
                    if (orderDate.isAfter(now.minusMonths(12))) {
                        LocalDate monthStart = orderDate.withDayOfMonth(1);
                        monthlyProfit.merge(monthStart, profit, Double::sum);
                    }

                    // Yearly
                    if (orderDate.getYear() >= now.getYear() - 4) {
                        yearlyProfit.merge(orderDate.getYear(), profit, Double::sum);
                    }
                });

        report.setWeeklyProfit(weeklyProfit);
        report.setMonthlyProfit(monthlyProfit);
        report.setYearlyProfit(yearlyProfit);
        return report;
    }

    private InventoryStats calculateInventoryStats(List<Order> orders, List<Product> products) {
        InventoryStats stats = new InventoryStats();
        Map<Long, Long> soldQuantities = new HashMap<>();

        orders.forEach(order -> order.getOrderItems().forEach(item -> {
            Long productId = item.getProduct().getId();
            soldQuantities.merge(productId, (long) item.getQuantity(), Long::sum);
        }));

        Map<String, InventorySummary> inventorySummary = products.stream()
                .collect(Collectors.toMap(
                        Product::getTitle,
                        product -> {
                            InventorySummary summary = new InventorySummary();
                            long stock = product.getStock();
                            long sold = soldQuantities.getOrDefault(product.getId(), 0L);
                            summary.setStock(stock);
                            summary.setSold(sold);
                            double total = stock + sold;
                            summary.setTurnoverRate(total > 0 ? (double) sold / total : 0.0);
                            return summary;
                        }
                ));

        stats.setInventorySummary(inventorySummary.entrySet().stream()
                .sorted(Map.Entry.comparingByValue(Comparator.comparingLong(InventorySummary::getStock).reversed()))
                .limit(10)
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (e1, e2) -> e1, LinkedHashMap::new)));
        return stats;
    }
}