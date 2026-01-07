package com.example.springsocial.model;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "coupons")
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId; // null nếu mã áp dụng cho tất cả khách hàng

    @Column(name = "code", nullable = false, unique = true)
    private String code;

    @Column(name = "discount_percentage", nullable = false)
    private double discountPercentage;

    @Column(name = "min_order_value", nullable = false)
    private double minOrderValue;

    @Column(name = "max_discount_value", nullable = false)
    private double maxDiscountValue;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "is_used", nullable = false)
    private boolean isUsed = false;

    @Column(name = "max_usage") // Số lượt sử dụng tối đa
    private Integer maxUsage; // null nếu không giới hạn (dành cho mã cá nhân)

    @Column(name = "used_count") // Số lượt đã sử dụng
    private int usedCount = 0;

    @Column(name = "coupon_type") // Loại mã giảm giá (để phân biệt)
    private String couponType;

    // Constructors
    public Coupon() {}

    public Coupon(String code, double discountPercentage, double minOrderValue, double maxDiscountValue, LocalDateTime expiresAt, int maxUsage, String couponType) {
        this.userId = null; // Mã áp dụng cho tất cả khách hàng
        this.code = code;
        this.discountPercentage = discountPercentage;
        this.minOrderValue = minOrderValue;
        this.maxDiscountValue = maxDiscountValue;
        this.expiresAt = expiresAt;
        this.maxUsage = maxUsage;
        this.couponType = couponType;
    }

    // Getters và Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public double getDiscountPercentage() {
        return discountPercentage;
    }

    public void setDiscountPercentage(double discountPercentage) {
        this.discountPercentage = discountPercentage;
    }

    public double getMinOrderValue() {
        return minOrderValue;
    }

    public void setMinOrderValue(double minOrderValue) {
        this.minOrderValue = minOrderValue;
    }

    public double getMaxDiscountValue() {
        return maxDiscountValue;
    }

    public void setMaxDiscountValue(double maxDiscountValue) {
        this.maxDiscountValue = maxDiscountValue;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public boolean isUsed() {
        return isUsed;
    }

    public void setUsed(boolean used) {
        isUsed = used;
    }

    public Integer getMaxUsage() {
        return maxUsage;
    }

    public void setMaxUsage(Integer maxUsage) {
        this.maxUsage = maxUsage;
    }

    public int getUsedCount() {
        return usedCount;
    }

    public void setUsedCount(int usedCount) {
        this.usedCount = usedCount;
    }

    public void incrementUsedCount() {
        this.usedCount++;
    }

    public String getCouponType() {
        return couponType;
    }

    public void setCouponType(String couponType) {
        this.couponType = couponType;
    }
}