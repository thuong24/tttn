package com.example.springsocial.service;

import com.example.springsocial.model.Order;
import com.example.springsocial.model.OrderStatus;
import com.example.springsocial.model.OrderStatusHistory;

import java.util.List;

public interface OrderService {
    Order createOrder(Order order);
    List<Order> getAllOrders();
    List<Order> getOrdersByUserId(Long userId);
    Order getOrderById(Long id);
    void deleteOrder(Long id);
    void updateOrderStatus(Long orderId, OrderStatus newStatus);
    List<OrderStatusHistory> getOrderStatusHistory(Long orderId);
    void cancelOrder(Long id);
    void requestReturnOrder(Long id);
}