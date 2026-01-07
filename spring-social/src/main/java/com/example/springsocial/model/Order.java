package com.example.springsocial.model;

import lombok.Data;

import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> orderItems = new ArrayList<>();

    @Column(name = "total_price", nullable = false)
    private Double totalPrice;

    @Column(name = "order_code", nullable = false, unique = true)
    private String orderCode;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private OrderStatus status;

    @PrePersist
    protected void onCreate() {
        this.createdDate = LocalDateTime.now();
        this.status = OrderStatus.PENDING_CONFIRMATION;
    }

    public void addOrderItem(OrderItem orderItem) {
        orderItems.add(orderItem);
        orderItem.setOrder(this);
    }

    public Order() {}

    public Order(User user, List<OrderItem> orderItems, String orderCode) {
        this.user = user;
        this.orderItems = orderItems != null ? orderItems : new ArrayList<>();
        for (OrderItem item : this.orderItems) {
            item.setOrder(this);
        }
        this.orderCode = orderCode;
        this.status = OrderStatus.PENDING_CONFIRMATION;
    }

    public Order(User user, List<OrderItem> orderItems) {
        this(user, orderItems, null);
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }
}