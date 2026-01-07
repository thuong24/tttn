package com.example.springsocial.controller;

import com.example.springsocial.model.Order;
import com.example.springsocial.model.OrderItem;
import com.example.springsocial.model.OrderStatus;
import com.example.springsocial.model.OrderStatusHistory;
import com.example.springsocial.model.PaymentVerificationTask;
import com.example.springsocial.model.Product;
import com.example.springsocial.model.User;
import com.example.springsocial.payload.order.OrderConfirmationRequest;
import com.example.springsocial.payload.order.OrderDTO;
import com.example.springsocial.payload.order.OrderItemDTO;
import com.example.springsocial.payload.order.OrderRequest;
import com.example.springsocial.payload.order.OrderStatusHistoryDTO;
import com.example.springsocial.payload.product.ProductResponse;
import com.example.springsocial.repository.OrderStatusHistoryRepository;
import com.example.springsocial.security.UserPrincipal;
import com.example.springsocial.service.EmailService;
import com.example.springsocial.service.OrderService;
import com.example.springsocial.service.ProductService;
import com.example.springsocial.service.UserService;
import com.example.springsocial.util.MappingUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import javax.transaction.Transactional;
import javax.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;
import java.util.Arrays;
import java.util.HashMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private static final Logger logger = LoggerFactory.getLogger(OrderController.class);

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserService userService;

    @Autowired
    private ProductService productService;

    @Autowired
    private OrderStatusHistoryRepository orderStatusHistoryRepository;

    @Value("https://img.vietqr.io")
    private String vietQRBaseUrl;

    @Value("MB")
    private String bankCode;

    @Value("0702775390")
    private String accountNumber;

    @Value("PHANNGOCTHUONG")
    private String accountName;

    @Value("https://script.googleusercontent.com/macros/echo?user_content_key=AehSKLgw1yUHvGG0oJE-CLfC4o5U7Qh7qcptj0F4UL16MGvD0mw1PbBTTJsT-WdqjslOFRKTOv8cmq1zfoP4D2XmvK4HYwwh7My_hlls4lyNrSeowE0WLl0fdlOGWB0aNyMSB7w2nxbWu8m97jiAnBu5DVZ_WZd4ckzcavaH8wBRKZ6vHywuQjWr7qK4FL3f8wwN16KtuRUHyWoOkFgnKKvADTP_qo7PWc5bFMm9cS-frQAntXHoZSGUmMvQUH7nlALTO8s9XchFrSHLT--JvSHf9u78ToGWAg&lib=M_4gvyoaq79SGqdxdq4W8ONe8DhPhAC8H")
    private String sheetUrl;

    @Autowired
    private EmailService emailService;

    private static class OrderInfo {
        Map<String, Object> data;
        long createdAt;

        OrderInfo(Map<String, Object> data) {
            this.data = data;
            this.createdAt = Instant.now().toEpochMilli();
        }
    }

    private final ConcurrentHashMap<String, OrderInfo> orderCodeMap = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Lock> orderLocks = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, PaymentVerificationTask> taskMap = new ConcurrentHashMap<>();
    private static final long TTL_SECONDS = 30 * 60 * 1000; // 30 phút TTL
    private static final long VERIFICATION_TIMEOUT = 3 * 60 * 1000; // 3 phút timeout

    private Lock getLock(String key) {
        return orderLocks.computeIfAbsent(key, k -> new ReentrantLock());
    }

    private void cleanupExpiredEntries() {
        long currentTime = Instant.now().toEpochMilli();
        orderCodeMap.entrySet().removeIf(entry -> (currentTime - entry.getValue().createdAt) > TTL_SECONDS);
        orderLocks.entrySet().removeIf(entry -> !orderCodeMap.containsKey(entry.getKey()));
        taskMap.entrySet().removeIf(entry -> (currentTime - entry.getValue().getLastCheckedAt()) > VERIFICATION_TIMEOUT);
    }

    @PostMapping("/qr")
    public ResponseEntity<?> createOrderWithQR(@RequestBody @Valid OrderRequest orderRequest) {
        logger.info("Received orderRequest: {}", orderRequest);
        try {
            double totalPrice = orderRequest.getTotalPrice();
            String orderCode;

            int maxRetries = 3;
            int attempt = 0;
            do {
                orderCode = "DH" + generateRandomNumber(10);
                attempt++;
                if (attempt > maxRetries) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body("Không thể tạo mã đơn hàng duy nhất sau nhiều lần thử");
                }
            } while (orderCodeMap.containsKey(orderCode));

            Lock lock = getLock(orderCode);
            lock.lock();
            try {
                cleanupExpiredEntries();

                String description = orderCode;
                if (description.length() > 50) {
                    description = description.substring(0, 50);
                }

                String qrCodeUrl = String.format(
                        "%s/image/%s-%s-qr_only.png?amount=%.2f&addInfo=%s&accountName=%s",
                        vietQRBaseUrl, bankCode, accountNumber, totalPrice, description, accountName);

                Map<String, Object> orderInfo = new ConcurrentHashMap<>();
                orderInfo.put("totalPrice", totalPrice);
                orderInfo.put("orderDTO", orderRequest.getOrderDTO());

                orderCodeMap.put(orderCode, new OrderInfo(orderInfo));

                return ResponseEntity.ok(Map.of(
                        "qrCodeUrl", qrCodeUrl,
                        "orderCode", orderCode));
            } finally {
                lock.unlock();
            }
        } catch (Exception e) {
            logger.error("Error creating QR code: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Lỗi khi tạo mã QR");
        }
    }

    private String generateRandomNumber(int length) {
        Random random = new Random();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(random.nextInt(10));
        }
        return sb.toString();
    }

    @PostMapping("/verify-payment-async")
    public ResponseEntity<?> startPaymentVerification(@RequestBody Map<String, String> request) {
        String orderCode = request.get("orderCode");
        if (orderCode == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                            "status", "ERROR",
                            "message", "Mã đơn hàng không được cung cấp!"
                    ));
        }

        String taskId = UUID.randomUUID().toString();
        Lock lock = getLock(orderCode);
        lock.lock();
        try {
            cleanupExpiredEntries();
            OrderInfo orderInfo = orderCodeMap.get(orderCode);
            if (orderInfo == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of(
                                "status", "ERROR",
                                "message", "Đơn hàng không còn tồn tại hoặc đã được xử lý!"
                        ));
            }

            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            Long userId = null;
            if (authentication != null && authentication.isAuthenticated() && !(authentication.getPrincipal() instanceof String)) {
                UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
                userId = userPrincipal.getId();
            }

            PaymentVerificationTask task = new PaymentVerificationTask(taskId, orderCode);
            task.setUserId(userId);
            taskMap.put(taskId, task);
            startVerificationTask(task);

            return ResponseEntity.ok(Map.of(
                    "status", "PENDING",
                    "message", "Đang kiểm tra thanh toán. Vui lòng kiểm tra trạng thái sau.",
                    "taskId", taskId
            ));
        } finally {
            lock.unlock();
        }
    }

    @Async("taskExecutor")
    @Transactional
    public void startVerificationTask(PaymentVerificationTask task) {
        logger.info("Starting verification task for taskId: {}", task.getTaskId());
        Lock lock = getLock(task.getOrderCode());
        lock.lock();
        try {
            OrderInfo orderInfo = orderCodeMap.get(task.getOrderCode());
            if (orderInfo == null) {
                task.setStatus("ERROR");
                task.setMessage("Đơn hàng không tồn tại!");
                return;
            }

            Double expectedAmount = (Double) orderInfo.data.get("totalPrice");
            int maxAttempts = 36;
            int attempt = 0;
            boolean isPaid = false;
            Double transferAmount = null;

            while (attempt < maxAttempts) {
                RestTemplate restTemplate = new RestTemplate();
                ResponseEntity<Map> response = restTemplate.getForEntity(sheetUrl, Map.class);
                if (response.getStatusCode() != HttpStatus.OK || response.getBody() == null) {
                    task.setStatus("ERROR");
                    task.setMessage("Không thể lấy dữ liệu!");
                    break;
                }

                List<Map<String, Object>> transactions = (List<Map<String, Object>>) response.getBody().get("data");
                Optional<Map<String, Object>> matchedTransaction = transactions.stream()
                        .filter(tx -> {
                            String description = (String) tx.get("Code TT");
                            return description != null && description.contains(task.getOrderCode());
                        })
                        .findFirst();

                if (matchedTransaction.isPresent()) {
                    Map<String, Object> tx = matchedTransaction.get();
                    Object transferAmountObj = tx.get("Số tiền");

                    if (transferAmountObj != null) {
                        transferAmount = Double.valueOf(transferAmountObj.toString());
                        if (Math.abs(transferAmount - expectedAmount) < 0.01) {
                            isPaid = true;
                            break;
                        }
                    }
                }

                Thread.sleep(5000);
                task.setLastCheckedAt(System.currentTimeMillis());
                attempt++;
            }

            if (isPaid) {
                Long userId = task.getUserId();
                if (userId == null) {
                    task.setStatus("ERROR");
                    task.setMessage("User ID không được cung cấp");
                    return;
                }

                User user = userService.getUserById(userId);
                if (user == null) {
                    task.setStatus("ERROR");
                    task.setMessage("User not found");
                    return;
                }

                OrderDTO orderDTO = (OrderDTO) orderInfo.data.get("orderDTO");
                List<OrderItem> orderItems = orderDTO.getOrderItems().stream().map(itemDTO -> {
                    ProductResponse productResponse = productService.getProductById(itemDTO.getProductId());
                    Product product = MappingUtil.mapToProduct(productResponse);
                    return new OrderItem(null, product, itemDTO.getQuantity(), itemDTO.getPrice());
                }).collect(Collectors.toList());

                Order order = new Order(user, orderItems, task.getOrderCode());
                order.setTotalPrice(transferAmount);
                order.setStatus(OrderStatus.PENDING_CONFIRMATION);
                Order savedOrder = orderService.createOrder(order);
                OrderDTO responseDTO = convertToDTO(savedOrder);

                Double totalPrice = transferAmount; // Sử dụng transferAmount
                Long pointsToAdd = (long) (totalPrice / 1000); // Cứ 1000 VNĐ = 1 điểm
                user.setAccumulate(user.getAccumulate() + pointsToAdd);
                userService.updateUser(user);

                task.setStatus("SUCCESS");
                task.setMessage("Thanh toán thành công");
                task.setData(responseDTO);
            } else {
                task.setStatus("ERROR");
                task.setMessage("Thanh toán thất bại!");
                orderCodeMap.remove(task.getOrderCode());
            }
        } catch (Exception e) {
            logger.error("Error in verification task for taskId {}: {}", task.getTaskId(), e.getMessage());
            task.setStatus("ERROR");
            task.setMessage("Lỗi khi kiểm tra thanh toán: " + e.getMessage());
        } finally {
            lock.unlock();
        }
    }
    // @Async("taskExecutor")
    // @Transactional
    // public void startVerificationTask(PaymentVerificationTask task) {
    //     logger.info("Fake verification for taskId: {}", task.getTaskId());
    //     Lock lock = getLock(task.getOrderCode());
    //     lock.lock();
    //     try {
    //         OrderInfo orderInfo = orderCodeMap.get(task.getOrderCode());
    //         if (orderInfo == null) {
    //             task.setStatus("ERROR");
    //             task.setMessage("Đơn hàng không tồn tại!");
    //             return;
    //         }

    //         Double totalPrice = (Double) orderInfo.data.get("totalPrice");
    //         OrderDTO orderDTO = (OrderDTO) orderInfo.data.get("orderDTO");

    //         Long userId = task.getUserId();
    //         if (userId == null) {
    //             task.setStatus("ERROR");
    //             task.setMessage("User ID không được cung cấp");
    //             return;
    //         }

    //         User user = userService.getUserById(userId);
    //         if (user == null) {
    //             task.setStatus("ERROR");
    //             task.setMessage("Không tìm thấy người dùng");
    //             return;
    //         }

    //         List<OrderItem> orderItems = orderDTO.getOrderItems().stream().map(itemDTO -> {
    //             ProductResponse productResponse = productService.getProductById(itemDTO.getProductId());
    //             Product product = MappingUtil.mapToProduct(productResponse);
    //             return new OrderItem(null, product, itemDTO.getQuantity(), itemDTO.getPrice());
    //         }).collect(Collectors.toList());

    //         Order order = new Order(user, orderItems, task.getOrderCode());
    //         order.setTotalPrice(totalPrice);
    //         order.setStatus(OrderStatus.PENDING_CONFIRMATION);
    //         Order savedOrder = orderService.createOrder(order);
    //         OrderDTO responseDTO = convertToDTO(savedOrder);

    //         Long pointsToAdd = (long) (totalPrice / 1000);
    //         user.setAccumulate(user.getAccumulate() + pointsToAdd);
    //         userService.updateUser(user);

    //         task.setStatus("SUCCESS");
    //         task.setMessage("Thanh toán thành công");
    //         task.setData(responseDTO);

    //         orderCodeMap.remove(task.getOrderCode());

    //     } catch (Exception e) {
    //         logger.error("Fake verification error: {}", e.getMessage());
    //         task.setStatus("ERROR");
    //         task.setMessage("Lỗi khi xử lý thanh toán: " + e.getMessage());
    //     } finally {
    //         lock.unlock();
    //     }
    // }

    @GetMapping("/check-payment-status/{taskId}")
    public ResponseEntity<?> checkPaymentStatus(@PathVariable String taskId) {
        logger.info("Checking payment status for taskId: {}", taskId);
        cleanupExpiredEntries();
        PaymentVerificationTask task = taskMap.get(taskId);
        if (task == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "status", "ERROR",
                            "message", "Task không tồn tại"
                    ));
        }

        long currentTime = System.currentTimeMillis();
        if (currentTime - task.getLastCheckedAt() > VERIFICATION_TIMEOUT) {
            task.setStatus("ERROR");
            task.setMessage("Thanh toán thất bại!");
            taskMap.remove(taskId);
            String orderCode = task.getOrderCode();
            if (orderCode != null) {
                orderCodeMap.remove(orderCode);
                orderLocks.remove(orderCode);
            } else {
                logger.warn("OrderCode is null for taskId: {}", taskId);
            }
        }

        Map<String, Object> response = new ConcurrentHashMap<>();
        response.put("status", task.getStatus());
        response.put("message", task.getMessage() != null ? task.getMessage() : "");
        if ("SUCCESS".equals(task.getStatus()) && task.getData() != null) {
            response.put("data", task.getData());
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<OrderDTO>> getAllOrders() {
        List<Order> orders = orderService.getAllOrders();
        List<OrderDTO> orderDTOs = orders.stream().map(this::convertToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(orderDTOs);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderDTO>> getOrdersByUserId(@PathVariable Long userId) {
        List<Order> orders = orderService.getOrdersByUserId(userId);
        List<OrderDTO> orderDTOs = orders.stream().map(this::convertToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(orderDTOs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDTO> getOrderById(@PathVariable Long id) {
        Order order = orderService.getOrderById(id);
        return ResponseEntity.ok(convertToDTO(order));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        orderService.deleteOrder(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelOrder(@PathVariable Long id) {
        orderService.cancelOrder(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/request-return")
    public ResponseEntity<Void> requestReturnOrder(@PathVariable Long id) {
        orderService.requestReturnOrder(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/send-confirmation")
    public ResponseEntity<?> sendOrderConfirmation(@RequestBody OrderConfirmationRequest emailRequest) {
        String result = emailService.sendOrderConfirmation(emailRequest);
        Map<String, String> response = new HashMap<>();
        response.put("message", result);
        if (result.contains("thành công")) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    private OrderDTO convertToDTO(Order order) {
        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setUserId(order.getUser().getId());
        dto.setOrderItems(order.getOrderItems().stream().map(this::convertToItemDTO).collect(Collectors.toList()));
        dto.setTotalPrice(order.getTotalPrice());
        dto.setOrderCode(order.getOrderCode());
        dto.setStatus(order.getStatus().getDisplayName());
        dto.setCreatedDate(order.getCreatedDate());

        // Map order items
        List<OrderItemDTO> itemDTOs = order.getOrderItems().stream()
            .map(this::convertToItemDTO)
            .collect(Collectors.toList());
        dto.setOrderItems(itemDTOs);

        // THÊM THÔNG TIN KHÁCH HÀNG
        if (order.getUser() != null) {
            dto.setCustomerName(order.getUser().getName());
            dto.setCustomerEmail(order.getUser().getEmail());
            dto.setCustomerPhone(order.getUser().getPhone());
            dto.setCustomerAddress(order.getUser().getAddress());
        } else {
            // Phòng trường hợp user bị null (hiếm nhưng an toàn)
            dto.setCustomerName("Khách lẻ");
            dto.setCustomerEmail("");
            dto.setCustomerPhone("");
            dto.setCustomerAddress("");
        }
        return dto;
    }

    private OrderItemDTO convertToItemDTO(OrderItem orderItem) {
        OrderItemDTO dto = new OrderItemDTO();
        dto.setId(orderItem.getId());
        dto.setTitle(orderItem.getProduct().getTitle());
        dto.setThumbnail(orderItem.getProduct().getThumbnail());
        dto.setProductId(orderItem.getProduct().getId());
        dto.setQuantity(orderItem.getQuantity());
        dto.setPrice(orderItem.getPrice());
        dto.setReviewed(orderItem.isReviewed());
        return dto;
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<String> updateOrderStatus(@PathVariable Long orderId, @RequestBody Map<String, String> request) {
        String statusStr = request.get("status");
        if (statusStr == null || statusStr.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Trạng thái không được để trống!");
        }
        try {
            OrderStatus newStatus = OrderStatus.valueOf(statusStr); // Chuyển đổi String thành OrderStatus
            orderService.updateOrderStatus(orderId, newStatus);
            return ResponseEntity.ok("Cập nhật trạng thái thành công!");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Trạng thái không hợp lệ! Trạng thái phải là một trong: " + 
                        String.join(", ", Arrays.stream(OrderStatus.values()).map(Enum::name).toList()));
        }
    }

    @GetMapping("/{orderId}/status-history")
    public ResponseEntity<List<OrderStatusHistoryDTO>> getOrderStatusHistory(
            @PathVariable Long orderId
    ) {
        List<OrderStatusHistory> history = orderStatusHistoryRepository.findByOrderId(orderId);
        List<OrderStatusHistoryDTO> historyDTOs = history.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(historyDTOs);
    }

    private OrderStatusHistoryDTO convertToDTO(OrderStatusHistory history) {
        OrderStatusHistoryDTO dto = new OrderStatusHistoryDTO();
        dto.setId(history.getId());
        dto.setOrderId(history.getOrder().getId());
        dto.setStatus(history.getStatus());
        dto.setTimestamp(history.getTimestamp());
        return dto;
    }
}