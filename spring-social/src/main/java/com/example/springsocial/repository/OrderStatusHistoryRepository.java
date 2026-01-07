package com.example.springsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.springsocial.model.OrderStatusHistory;

import java.util.List;

public interface OrderStatusHistoryRepository extends JpaRepository<OrderStatusHistory, Long> {
    @Query("SELECT h FROM OrderStatusHistory h WHERE h.order.id = :orderId")
    List<OrderStatusHistory> findByOrderId(@Param("orderId") Long orderId);
}
