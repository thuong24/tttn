package com.example.springsocial.service.impl;

import com.example.springsocial.model.Order;
import com.example.springsocial.model.OrderStatus;
import com.example.springsocial.model.OrderStatusHistory;
import com.example.springsocial.repository.OrderRepository;
import com.example.springsocial.repository.OrderStatusHistoryRepository;
import com.example.springsocial.service.OrderService;
import com.example.springsocial.service.ProductService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderStatusHistoryRepository orderStatusHistoryRepository;

    @Autowired
    private ProductService productService;

    @Override
    public Order createOrder(Order order) {
        Order savedOrder = orderRepository.save(order);
        OrderStatusHistory history = new OrderStatusHistory(savedOrder, OrderStatus.PENDING_CONFIRMATION, LocalDateTime.now());
        orderStatusHistoryRepository.save(history);
        return savedOrder;
    }

    @Override
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Override
    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    @Override
    public Order getOrderById(Long id) {
        Optional<Order> order = orderRepository.findById(id);
        return order.orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
    }

    @Override
    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found with id: " + id);
        }
        orderRepository.deleteById(id);
    }

    @Override
    public void cancelOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        // Nếu đã huỷ rồi thì không xử lý lại
        if (order.getStatus() == OrderStatus.CANCELLED) {
            return;
        }

        // ================== CẬP NHẬT TRẠNG THÁI ĐƠN ==================
        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);

        // ================== GHI LỊCH SỬ (CANCELLED) ==================
        OrderStatusHistory history = new OrderStatusHistory();
        history.setOrder(order);
        history.setStatus(OrderStatus.CANCELLED);
        history.setTimestamp(LocalDateTime.now());
        orderStatusHistoryRepository.save(history);

        // ================== HOÀN STOCK ==================
        // productService.increaseStockBatch(order.getOrderItems());

    }

    @Override
@Transactional
public void requestReturnOrder(Long orderId) {
    Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));

    // Chỉ cho trả hàng khi đã giao
    if (order.getStatus() != OrderStatus.DELIVERED) {
        throw new IllegalStateException("Chỉ có thể yêu cầu trả hàng khi đơn đã giao");
    }

    // ================== UPDATE STATUS ==================
    order.setStatus(OrderStatus.RETURN_REQUESTED);
    orderRepository.save(order);

    // ================== SAVE HISTORY ==================
    OrderStatusHistory history = new OrderStatusHistory();
    history.setOrder(order);
    history.setStatus(OrderStatus.RETURN_REQUESTED);
    history.setTimestamp(LocalDateTime.now());
    orderStatusHistoryRepository.save(history);
}

    @Override
@Transactional
public void updateOrderStatus(Long orderId, OrderStatus newStatus) {
    Order order = getOrderById(orderId);
    OrderStatus oldStatus = order.getStatus();

    if (oldStatus == newStatus) {
        return;
    }

    // Validate allowed transitions (strict, no backward transitions)
    switch (oldStatus) {
        case PENDING_CONFIRMATION:
            if (newStatus != OrderStatus.PROCESSING) {
                throw new IllegalStateException("Từ PENDING_CONFIRMATION chỉ được chuyển sang PROCESSING.");
            }
            break;
        case PROCESSING:
            if (newStatus != OrderStatus.SHIPPED) {
                throw new IllegalStateException("Từ PROCESSING chỉ được chuyển sang SHIPPED.");
            }
            break;
        case SHIPPED:
            if (newStatus != OrderStatus.DELIVERED) {
                throw new IllegalStateException("Từ SHIPPED chỉ được chuyển sang DELIVERED.");
            }
            break;
        case CANCELLED:
            if (newStatus != OrderStatus.RETURNED) {
                throw new IllegalStateException("Từ CANCELLED chỉ được chuyển sang RETURNED.");
            }
            break;
        case RETURN_REQUESTED:
            if (newStatus != OrderStatus.RETURNPED) {
                throw new IllegalStateException("Từ RETURN_REQUESTED chỉ được chuyển sang RETURNPED.");
            }
            break;
        case RETURNPED:
            if (newStatus != OrderStatus.RETURNED) {
                throw new IllegalStateException("Từ RETURNPED chỉ được chuyển sang RETURNED.");
            }
            break;
        default:
            // Nếu là DELIVERED, RETURNED hoặc trạng thái khác: không cho chuyển tiếp
            throw new IllegalStateException("Không cho phép chuyển trạng thái từ " + oldStatus + " sang " + newStatus + ".");
    }

    // Cập nhật trạng thái
    order.setStatus(newStatus);
    orderRepository.save(order);

    // Ghi lại lịch sử trạng thái
    OrderStatusHistory history = new OrderStatusHistory();
    history.setOrder(order);
    history.setStatus(newStatus);
    history.setTimestamp(LocalDateTime.now());
    orderStatusHistoryRepository.save(history);

    // CHỈ giảm stock khi SHIPPED -> DELIVERED
    if (oldStatus == OrderStatus.SHIPPED && newStatus == OrderStatus.DELIVERED) {
        productService.reduceStockBatch(order.getOrderItems());
    } else if (oldStatus == OrderStatus.RETURN_REQUESTED && newStatus == OrderStatus.RETURNPED) {
        // Hoàn stock khi nhận hàng trả
        productService.increaseStockBatch(order.getOrderItems());
    }
}

    @Override
    public List<OrderStatusHistory> getOrderStatusHistory(Long orderId) {
        return orderStatusHistoryRepository.findByOrderId(orderId);
    }

    
}