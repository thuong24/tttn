package com.example.springsocial.controller;

import com.example.springsocial.payload.ApiResponse;
import com.example.springsocial.security.CurrentUser;
import com.example.springsocial.security.UserPrincipal;
import com.example.springsocial.service.CouponExchangeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coupon")
@PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
public class CouponExchangeController {

    @Autowired
    private CouponExchangeService couponExchangeService;

    @PostMapping("/exchange-points")
    public ResponseEntity<?> exchangePoints(
            @CurrentUser UserPrincipal userPrincipal,
            @RequestParam("points") Long points) {

        ApiResponse response = couponExchangeService.exchangePointsToCoupon(userPrincipal.getId(), points);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }
}