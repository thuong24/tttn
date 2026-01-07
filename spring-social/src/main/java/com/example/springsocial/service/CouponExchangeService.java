package com.example.springsocial.service;

import com.example.springsocial.payload.ApiResponse;

public interface CouponExchangeService {
    ApiResponse exchangePointsToCoupon(Long userId, Long pointsToExchange);
}