package com.example.springsocial.controller;

import com.example.springsocial.model.Coupon;
import com.example.springsocial.security.CurrentUser;
import com.example.springsocial.security.UserPrincipal;
import com.example.springsocial.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {

    @Autowired
    private CouponService couponService;

    // API mới để lấy tất cả mã giảm giá (dành cho admin)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Coupon>> getAllCoupons() {
        List<Coupon> coupons = couponService.getAllCoupons();
        return ResponseEntity.ok(coupons);
    }

    // API để lấy danh sách mã giảm giá tự động còn hiệu lực cho người dùng
    @GetMapping("/auto")
    public ResponseEntity<List<Coupon>> getUserCoupons(@CurrentUser UserPrincipal userPrincipal) {
        Long userId = userPrincipal.getId();
        List<Coupon> userCoupons = couponService.getAvailableCouponsForUser(userId);
        return ResponseEntity.ok(userCoupons);
    }

    // API để áp dụng mã giảm giá tự động
    @PostMapping("/apply-auto")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<?> applyAutoCoupon(@RequestBody ApplyCouponRequest request, @CurrentUser UserPrincipal userPrincipal) {
        try {
            // Kiểm tra userId trong request có khớp với userId của người dùng hiện tại không
            Long userId = userPrincipal.getId();
            if (!userId.equals(request.getUserId())) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Invalid user ID");
                errorResponse.put("message", "User ID in request does not match the authenticated user");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Áp dụng mã giảm giá
            double discount = couponService.applyCoupon(request.getCode(), request.getTotalPrice(), request.getUserId());
            return ResponseEntity.ok(discount);

        } catch (RuntimeException e) {
            // Xử lý ngoại lệ và trả về thông báo lỗi thân thiện
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to apply coupon");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    // API test: Gọi thủ công các phương thức tự động
    @PostMapping("/test/generate-new-user")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateNewUserCoupon() {
        couponService.generateNewUserCoupon();
        return ResponseEntity.ok("Generated New User Coupon");
    }

    @PostMapping("/test/generate-spending-threshold")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateSpendingThresholdCoupon() {
        couponService.generateSpendingThresholdCoupon();
        return ResponseEntity.ok("Generated Spending Threshold Coupon");
    }

    @PostMapping("/test/generate-first-order")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateFirstOrderCoupon() {
        couponService.generateFirstOrderCoupon();
        return ResponseEntity.ok("Generated First Order Coupon");
    }

    @PostMapping("/test/generate-loyal-customer")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateLoyalCustomerCoupon() {
        couponService.generateLoyalCustomerCoupon();
        return ResponseEntity.ok("Generated Loyal Customer Coupon");
    }

    @PostMapping("/test/generate-birthday")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateBirthdayCoupon() {
        couponService.generateBirthdayCoupon();
        return ResponseEntity.ok("Generated Birthday Coupon");
    }

    @PostMapping("/test/generate-holiday")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateHolidayCoupons() {
        couponService.generateHolidayCoupons();
        return ResponseEntity.ok("Generated Holiday Coupon");
    }

    @PostMapping("/test/generate-end-of-month")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateEndOfMonthCoupons() {
        couponService.generateEndOfMonthCoupons();
        return ResponseEntity.ok("Generated End of Month Coupon");
    }

    @PostMapping("/test/generate-inactive-user")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateInactiveUserCoupon() {
        couponService.generateInactiveUserCoupon();
        return ResponseEntity.ok("Generated Inactive User Coupon");
    }

    @PostMapping("/test/generate-special-day")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateSpecialDayCoupons() {
        couponService.generateSpecialDayCoupons();
        return ResponseEntity.ok("Generated Special Day Coupon");
    }

    @PostMapping("/test/generate-monthly-spending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateMonthlySpendingCoupons() {
        couponService.generateMonthlySpendingCoupons();
        return ResponseEntity.ok("Generated Monthly Spending Coupon");
    }

    @PostMapping("/test/generate-referral")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testGenerateReferralCoupon() {
        couponService.generateReferralCoupon();
        return ResponseEntity.ok("Generated Referral Coupon");
    }

    @PostMapping("/test/delete-auto-coupons")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> testDeleteAutoCoupons() {
        couponService.deleteAllAutoCoupons();
        return ResponseEntity.ok("Deleted All Auto Coupons");
    }

    // API để xóa mã giảm giá theo userId
    @DeleteMapping("/user-specific/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteUserSpecificCoupons(@PathVariable Long userId) {
        couponService.deleteUserSpecificCoupons(userId);
        return ResponseEntity.ok("Deleted all user-specific coupons for user ID: " + userId);
    }

    // API để xóa tất cả mã giảm giá có userId
    @DeleteMapping("/user-specific")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteAllUserSpecificCoupons() {
        couponService.deleteAllUserSpecificCoupons();
        return ResponseEntity.ok("Deleted all user-specific coupons");
    }
}

// DTO để áp dụng mã giảm giá
class ApplyCouponRequest {
    private String code;
    private Long userId;
    private double totalPrice;

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public double getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(double totalPrice) {
        this.totalPrice = totalPrice;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}