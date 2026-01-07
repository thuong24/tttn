package com.example.springsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.springsocial.model.Coupon;

import java.util.List;

public interface CouponRepository extends JpaRepository<Coupon, Long> {
    Coupon findByCode(String code);

    List<Coupon> findByUserIdIsNull();

    List<Coupon> findByUserId(Long userId);
    
    List<Coupon> findByUserIdIsNotNull();
    boolean existsByCode(String code);
}
