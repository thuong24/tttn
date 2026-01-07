package com.example.springsocial.service;

import com.example.springsocial.model.Coupon;
import com.example.springsocial.model.Order;
import com.example.springsocial.model.User;
import com.example.springsocial.repository.CouponRepository;
import com.example.springsocial.repository.OrderRepository;
import com.example.springsocial.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CouponService {

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private NotificationService notificationService;

    // Tạo mã giảm giá tự động (chung, không gắn với userId)
    private Coupon createAutoCoupon(String couponType, double discountPercentage, double minOrderValue,
            double maxDiscountValue, int daysValid) {
        long totalUsers = userRepository.count();
        Random random = new Random();
        int maxUsage = (int) (totalUsers + random.nextInt((int) (totalUsers * 0.5))); // Random thêm 0-50% tổng số khách
                                                                                      // hàng

        String code = couponType + "-" + UUID.randomUUID().toString().substring(0, 8);
        LocalDateTime expiresAt = LocalDateTime.now().plusDays(daysValid);
        Coupon coupon = new Coupon(code, discountPercentage, minOrderValue, maxDiscountValue, expiresAt, maxUsage,
                couponType);
        return couponRepository.save(coupon);
    }

    // Tạo mã giảm giá riêng (gắn với userId)
    private Coupon createUserSpecificCoupon(Long userId, String couponType, double discountPercentage,
            double minOrderValue, double maxDiscountValue, int daysValid) {
        String code = couponType + "-" + UUID.randomUUID().toString().substring(0, 8);
        LocalDateTime expiresAt = LocalDateTime.now().plusDays(daysValid);
        Coupon coupon = new Coupon(code, discountPercentage, minOrderValue, maxDiscountValue, expiresAt, 1, couponType);
        coupon.setUserId(userId); // Gắn với userId
        return couponRepository.save(coupon);
    }

    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    // Xóa tất cả mã giảm giá tự động vào ngày cuối tháng
    @Scheduled(cron = "0 0 8 L * ?") // Chạy vào 8h sáng ngày cuối tháng
    public void deleteAllAutoCoupons() {
        List<Coupon> autoCoupons = couponRepository.findByUserIdIsNull();
        couponRepository.deleteAll(autoCoupons);
    }

    public void deleteUserSpecificCoupons(Long userId) {
        List<Coupon> userCoupons = couponRepository.findByUserId(userId);
        couponRepository.deleteAll(userCoupons);
    }

    // Xóa tất cả mã giảm giá có userId
    public void deleteAllUserSpecificCoupons() {
        List<Coupon> userSpecificCoupons = couponRepository.findByUserIdIsNotNull();
        couponRepository.deleteAll(userSpecificCoupons);
    }

    // Trường hợp 1: Người dùng mới (tạo mã chung, nhưng chỉ áp dụng cho người dùng
    // tạo trong tháng này)
    @Scheduled(cron = "0 0 8 1 * ?") // Chạy vào ngày 1 mỗi tháng
    public void generateNewUserCoupon() {
        Coupon coupon = createAutoCoupon("NEW", 10.0, 0, 50000, 7);
        notifyAllUsers("Chào mừng người dùng mới!",
                "Nhận mã giảm giá 10% (dành cho tài khoản mới): " + coupon.getCode());
    }

    // Trường hợp 2: Chi tiêu đạt ngưỡng (tạo mã chung)
    @Scheduled(cron = "0 0 8 1 * ?") // Chạy vào ngày 1 mỗi tháng
    public void generateSpendingThresholdCoupon() {
        Coupon coupon = createAutoCoupon("SPENDING_THRESHOLD", 15.0, 500000, 100000, 30);
        notifyAllUsers("Thưởng chi tiêu!", "Nhận mã giảm giá 15% cho chi tiêu trên 500k: " + coupon.getCode());
    }

    // Trường hợp 3: Đơn hàng đầu tiên (tạo mã chung, kiểm tra khi áp dụng)
    @Scheduled(cron = "0 0 8 1 * ?") // Chạy vào ngày 1 mỗi tháng
    public void generateFirstOrderCoupon() {
        Coupon coupon = createAutoCoupon("FIRST_ORDER", 20.0, 0, 100000, 7);
        notifyAllUsers("Đơn hàng đầu tiên!", "Nhận mã giảm giá 20% cho đơn hàng đầu tiên: " + coupon.getCode());
    }

    // Trường hợp 4: Khách hàng thân thiết (tạo mã chung)
    @Scheduled(cron = "0 0 8 1 * ?") // Chạy vào ngày 1 mỗi tháng
    public void generateLoyalCustomerCoupon() {
        Coupon coupon = createAutoCoupon("LOYAL_CUSTOMER", 25.0, 300000, 150000, 30);
        notifyAllUsers("Khách hàng thân thiết!", "Nhận mã giảm giá 25% cho khách hàng thân thiết: " + coupon.getCode());
    }

    // Trường hợp 5: Sinh nhật người dùng (tạo mã riêng cho từng userId)
    @Scheduled(cron = "0 0 8 * * ?") // Chạy mỗi ngày lúc 8h sáng
    public void generateBirthdayCoupon() {
        LocalDate today = LocalDate.now();
        List<User> birthdayUsers = userRepository.findAll().stream()
                .filter(user -> user.getDateOfBirth() != null &&
                        user.getDateOfBirth().getDayOfMonth() == today.getDayOfMonth() &&
                        user.getDateOfBirth().getMonthValue() == today.getMonthValue())
                .collect(Collectors.toList());

        for (User user : birthdayUsers) {
            Coupon coupon = createUserSpecificCoupon(user.getId(), "BIRTHDAY", 30.0, 200000, 200000, 7);
            notificationService.sendNotification(user.getId(), "Chúc mừng sinh nhật!",
                    "Nhận mã giảm giá 30% cho sinh nhật của bạn: " + coupon.getCode());
        }
    }

    // Trường hợp 6: Khuyến mãi định kỳ (ngày lễ, tạo mã chung)
    @Scheduled(cron = "0 0 8 1 1 ?") // Chạy vào ngày 1/1 mỗi năm
    public void generateHolidayCoupons() {
        Coupon coupon = createAutoCoupon("HOLIDAY", 10.0, 100000, 50000, 7);
        notifyAllUsers("Khuyến mãi năm mới!", "Nhận mã giảm giá 10%: " + coupon.getCode());
    }

    // Trường hợp 7: Ngày cuối tháng (tạo mã chung)
    @Scheduled(cron = "0 0 8 1 * ?") // Chạy vào ngày 1 mỗi tháng
    public void generateEndOfMonthCoupons() {
        Coupon coupon = createAutoCoupon("END_OF_MONTH", 5.0, 50000, 30000, 3);
        notifyAllUsers("Khuyến mãi cuối tháng!", "Nhận mã giảm giá 5%: " + coupon.getCode());
    }

    // Trường hợp 8: Khách hàng không hoạt động (tạo mã riêng cho từng userId)
    @Scheduled(cron = "0 0 8 1 * ?") // Chạy vào ngày 1 mỗi tháng
    public void generateInactiveUserCoupon() {
        LocalDateTime startOfMonth = YearMonth.now().atDay(1).atStartOfDay();
        LocalDateTime endOfMonth = YearMonth.now().atEndOfMonth().atTime(23, 59, 59);

        List<User> inactiveUsers = userRepository.findAll().stream()
                .filter(user -> {
                    List<Order> orders = orderRepository.findByUserIdAndCreatedDateBetween(user.getId(), startOfMonth,
                            endOfMonth);
                    return orders.isEmpty();
                })
                .collect(Collectors.toList());

        for (User user : inactiveUsers) {
            Coupon coupon = createUserSpecificCoupon(user.getId(), "INACTIVE", 10.0, 100000, 50000, 7);
            notificationService.sendNotification(user.getId(), "Chúng tôi nhớ bạn!",
                    "Nhận mã giảm giá 10% để quay lại mua sắm: " + coupon.getCode());
        }
    }

    // Trường hợp 9: Đặt hàng vào ngày đặc biệt (Black Friday, 11/11, 12/12, tạo mã
    // chung)
    @Scheduled(cron = "0 0 8 11,12 11,12 ?") // Chạy vào 8h sáng ngày 11/11 và 12/12
    public void generateSpecialDayCoupons() {
        LocalDate today = LocalDate.now();
        if ((today.getDayOfMonth() == 11 && today.getMonthValue() == 11) ||
                (today.getDayOfMonth() == 12 && today.getMonthValue() == 12)) {
            Coupon coupon = createAutoCoupon("SPECIAL_DAY", 20.0, 200000, 100000, 3);
            notifyAllUsers("Khuyến mãi đặc biệt!", "Nhận mã giảm giá 20% cho ngày lễ mua sắm: " + coupon.getCode());
        }
    }

    // Trường hợp 10: Đạt doanh số hàng tháng (tạo mã riêng cho từng userId)
    @Scheduled(cron = "0 0 8 1 * ?") // Chạy vào ngày 1 mỗi tháng
    public void generateMonthlySpendingCoupons() {
        LocalDateTime startOfLastMonth = YearMonth.now().minusMonths(1).atDay(1).atStartOfDay();
        LocalDateTime endOfLastMonth = YearMonth.now().minusMonths(1).atEndOfMonth().atTime(23, 59, 59);

        List<User> eligibleUsers = userRepository.findAll().stream()
                .filter(user -> {
                    List<Order> orders = orderRepository.findByUserIdAndCreatedDateBetween(user.getId(),
                            startOfLastMonth, endOfLastMonth);
                    double totalSpending = orders.stream().mapToDouble(Order::getTotalPrice).sum();
                    return totalSpending >= 500000; // Doanh số tối thiểu 500k
                })
                .collect(Collectors.toList());

        for (User user : eligibleUsers) {
            Coupon coupon = createUserSpecificCoupon(user.getId(), "MONTHLY_SPENDING", 10.0, 200000, 50000, 15);
            notificationService.sendNotification(user.getId(), "Thưởng chi tiêu!",
                    "Nhận mã giảm giá 10% vì chi tiêu trên 500k tháng trước: " + coupon.getCode());
        }
    }

    @Scheduled(cron = "0 0 8 1 * ?")
    public void generateReferralCoupon() {
        Coupon coupon = createAutoCoupon("REFERRAL", 15.0, 100000, 70000, 7);
        notifyAllUsers("Giới thiệu bạn bè!", "Nhận mã giảm giá 15% từ chương trình giới thiệu: " + coupon.getCode());
    }

    private void notifyAllUsers(String title, String body) {
        List<Long> userIds = userRepository.findAll().stream().map(User::getId).toList();
        for (Long userId : userIds) {
            notificationService.sendNotification(userId, title, body);
        }
    }

    @Transactional(isolation = Isolation.SERIALIZABLE)
    public double applyCoupon(String code, double totalPrice, Long userId) {
        Coupon coupon = couponRepository.findByCode(code);
        if (coupon == null) {
            throw new RuntimeException("Mã giảm giá không hợp lệ");
        }

        if (coupon.getUserId() != null && !coupon.getUserId().equals(userId)) {
            throw new RuntimeException("Mã giảm giá này không áp dụng cho bạn");
        }

        if (coupon.getCouponType().equals("NEW")) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
            LocalDateTime startOfMonth = YearMonth.now().atDay(1).atStartOfDay();
            LocalDateTime endOfMonth = YearMonth.now().atEndOfMonth().atTime(23, 59, 59);
            if (user.getCreatedAt() == null || user.getCreatedAt().isBefore(startOfMonth)
                    || user.getCreatedAt().isAfter(endOfMonth)) {
                throw new RuntimeException("Mã giảm giá này chỉ áp dụng cho tài khoản tạo trong tháng hiện tại");
            }
        }

        if (coupon.getCouponType().equals("FIRST_ORDER")) {
            List<Order> userOrders = orderRepository.findByUserId(userId);
            if (!userOrders.isEmpty()) {
                throw new RuntimeException("Mã giảm giá này chỉ áp dụng cho đơn hàng đầu tiên");
            }
        }

        // Kiểm tra số lượt sử dụng còn lại
        if (coupon.getUsedCount() >= coupon.getMaxUsage()) {
            throw new RuntimeException("Mã giảm giá đã hết lượt sử dụng");
        }

        if (LocalDateTime.now().isAfter(coupon.getExpiresAt())) {
            throw new RuntimeException("Mã giảm giá đã hết hạn");
        }
        if (totalPrice < coupon.getMinOrderValue()) {
            throw new RuntimeException("Đơn hàng chưa đạt giá trị tối thiểu để áp dụng mã");
        }

        BigDecimal totalPriceBD = BigDecimal.valueOf(totalPrice);
        BigDecimal discountPercentageBD = BigDecimal.valueOf(coupon.getDiscountPercentage())
                .divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
        BigDecimal maxDiscountValueBD = BigDecimal.valueOf(coupon.getMaxDiscountValue());

        BigDecimal discountBD = totalPriceBD.multiply(discountPercentageBD).setScale(0, RoundingMode.HALF_UP);
        if (discountBD.compareTo(maxDiscountValueBD) > 0) {
            discountBD = maxDiscountValueBD;
        }

        // Tăng số lượt sử dụng trong giao dịch
        coupon.incrementUsedCount();
        couponRepository.save(coupon);

        return discountBD.doubleValue();
    }

    public List<Coupon> getAvailableCouponsForUser(Long userId) {
        LocalDateTime now = LocalDateTime.now();
        return couponRepository.findAll().stream()
                .filter(c -> (c.getUserId() == null || c.getUserId().equals(userId)) &&
                        c.getUsedCount() < c.getMaxUsage() &&
                        now.isBefore(c.getExpiresAt()))
                .collect(Collectors.toList());
    }
}