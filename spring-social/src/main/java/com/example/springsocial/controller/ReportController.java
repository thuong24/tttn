package com.example.springsocial.controller;

import com.example.springsocial.model.Order;
import com.example.springsocial.model.OrderStatus;
import com.example.springsocial.payload.report.*;
import com.example.springsocial.repository.OrderRepository;
import com.example.springsocial.security.CurrentUser;
import com.example.springsocial.service.ReportService;
import com.example.springsocial.security.UserPrincipal;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")  // Bảo vệ chỉ cho admin
    public DashboardReport getDashboardReport() {
        return reportService.getDashboardReport();
    }

    @GetMapping("/user-spending-last-30-days")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Double>> getUserSpendingLast30Days(@CurrentUser UserPrincipal userPrincipal) {
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);

        Double totalSpending = orderRepository.findByUserId(userPrincipal.getId()).stream()
            .filter(order -> order.getCreatedDate().isAfter(thirtyDaysAgo))
            .filter(order -> order.getStatus() == OrderStatus.DELIVERED) // Chỉ tính đơn đã giao
            .mapToDouble(Order::getTotalPrice)
            .sum();

        Map<String, Double> response = Map.of("totalSpending", totalSpending);
        return ResponseEntity.ok(response);
    }
}