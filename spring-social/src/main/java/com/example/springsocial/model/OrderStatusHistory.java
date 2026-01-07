package com.example.springsocial.model;

import javax.persistence.*;

import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "order_status_history")
public class OrderStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private OrderStatus status; // Sử dụng OrderStatus thay vì String

    @Column(name = "timestamp", nullable = false)
    private LocalDateTime timestamp;

    public OrderStatusHistory() {}

    public OrderStatusHistory(Order order, OrderStatus status, LocalDateTime timestamp) {
        this.order = order;
        this.status = status;
        this.timestamp = timestamp;
    }

}
