// src/main/java/com/example/springsocial/service/impl/CouponExchangeServiceImpl.java
package com.example.springsocial.service.impl;

import com.example.springsocial.model.Coupon;
import com.example.springsocial.model.Notification;
import com.example.springsocial.model.User;
import com.example.springsocial.payload.ApiResponse;
import com.example.springsocial.repository.CouponRepository;
import com.example.springsocial.repository.NotificationRepository;
import com.example.springsocial.repository.UserRepository;
import com.example.springsocial.service.CouponExchangeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
public class CouponExchangeServiceImpl implements CouponExchangeService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    private static final long POINTS_PER_1000VND = 1L; // 1 điểm = 1000đ
    private static final String COUPON_PREFIX = "POINT-";

    @Override
    @Transactional
    public ApiResponse exchangePointsToCoupon(Long userId, Long pointsToExchange) {
        // Validate input
        if (pointsToExchange == null || pointsToExchange <= 0) {
            return new ApiResponse(false, "Số điểm đổi phải lớn hơn 0");
        }

        // Kiểm tra user tồn tại
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return new ApiResponse(false, "Không tìm thấy người dùng");
        }

        User user = userOpt.get();

        // Kiểm tra điểm đủ không
        if (user.getAccumulate() < pointsToExchange) {
            return new ApiResponse(false, "Điểm tích lũy không đủ để đổi. Bạn chỉ có " + user.getAccumulate() + " điểm.");
        }

        // Tính giá trị giảm giá
        double discountValue = pointsToExchange * 1000.0;

        // Tạo mã giảm giá duy nhất
        String couponCode = generateUniqueCouponCode();

        // Tạo coupon cá nhân
        Coupon coupon = new Coupon();
        coupon.setUserId(userId);                    // Chỉ user này dùng được
        coupon.setCode(couponCode);                  // Mã duy nhất
        coupon.setDiscountPercentage(100.0);           // Giảm cố định (không %)
        coupon.setMinOrderValue(0.0);                // Không yêu cầu đơn tối thiểu
        coupon.setMaxDiscountValue(discountValue);    // Giá trị giảm tối đa = số tiền đổi được
        coupon.setExpiresAt(LocalDateTime.now().plusDays(1)); // Hết hạn sau 24 giờ
        coupon.setMaxUsage(1);                       // Chỉ dùng 1 lần
        coupon.setUsedCount(0);
        coupon.setCouponType("POINT_EXCHANGE");      // Loại đặc biệt

        couponRepository.save(coupon);

        // Trừ điểm tích lũy
        user.setAccumulate(user.getAccumulate() - pointsToExchange);
        userRepository.save(user);

        // Gửi thông báo đẹp và nhắc nhở
        String title = "🎉 Đổi điểm thành công!";
        String body = String.format(
                "Bạn đã đổi %,d điểm thành mã giảm giá %s trị giá %,.0f ₫!\n\n" +
                "✅ Mã chỉ sử dụng được 1 lần duy nhất\n" +
                "⏰ Hết hạn sau 24 giờ\n\n" +
                "Nhanh tay áp dụng khi mua sắm nhé! 💨",
                pointsToExchange,
                couponCode,
                discountValue
        );

        Notification notification = new Notification(userId, title, body);
        notificationRepository.save(notification);

        // Trả về kết quả thành công
        return new ApiResponse(
                true,
                "Đổi điểm thành công! Mã giảm giá của bạn là: " + couponCode,
                coupon
        );
    }

    /**
     * Tạo mã giảm giá duy nhất dạng POINT-XXXXXX (6 chữ số)
     */
    private String generateUniqueCouponCode() {
        Random random = new Random();
        String code;
        do {
            int number = 100000 + random.nextInt(900000); // Từ 100000 đến 999999
            code = COUPON_PREFIX + number;
        } while (couponRepository.existsByCode(code)); // Đảm bảo không trùng
        return code;
    }
}