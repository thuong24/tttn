package com.example.springsocial.repository;

import com.example.springsocial.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    // Phương thức tìm đơn hàng theo userId
    List<Order> findByUserId(Long userId);

    // Đếm số đơn hàng theo userId
    long countByUserId(Long userId);

    // Phương thức tìm đơn hàng theo userId và khoảng thời gian createdDate
    List<Order> findByUserIdAndCreatedDateBetween(Long userId, LocalDateTime start, LocalDateTime end);
}