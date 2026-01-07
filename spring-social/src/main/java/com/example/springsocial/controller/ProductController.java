package com.example.springsocial.controller;

import com.example.springsocial.model.User;
import com.example.springsocial.payload.product.ProductRequest;
import com.example.springsocial.payload.product.ProductResponse;
import com.example.springsocial.repository.UserRepository;
import com.example.springsocial.service.NotificationService;
import com.example.springsocial.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api")
public class ProductController {

    private static final Logger logger = LoggerFactory.getLogger(ProductController.class);

    @Autowired
    private ProductService productService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/products")
    public Page<ProductResponse> getAllProducts(
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(defaultValue = "0") int skip) {
        return productService.getAllProductsWithPagination(limit, skip);
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id) {
        ProductResponse product = productService.getProductById(id);
        return ResponseEntity.ok(product);
    }

    @GetMapping("/products/latest")
    public ResponseEntity<List<ProductResponse>> getLatestProducts() {
        try {
            logger.info("Fetching the 10 latest products");
            List<ProductResponse> latestProducts = productService.getLatestProducts(10);
            return ResponseEntity.ok(latestProducts);
        } catch (Exception e) {
            logger.error("Error fetching latest products", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @PostMapping(value = "/product") // Khớp với frontend
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createProduct(
            @RequestBody ProductRequest productRequest) {
        try {
            logger.info("Creating product with request: {}", productRequest);
            ProductResponse newProduct = productService.createProduct(productRequest);
            return ResponseEntity.ok(newProduct);
        } catch (IllegalArgumentException e) {
            logger.error("Error creating product", e);
            return ResponseEntity.badRequest().body(new ErrorResponse("Failed to create product: " + e.getMessage()));
        } catch (Exception e) {
            logger.error("Error creating product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorResponse("Server error: " + e.getMessage()));
        }
    }

    @PutMapping(value = "/product/{id}") // Khớp với frontend
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductRequest productRequest) {
        try {
            logger.info("Updating product with id {}: {}", id, productRequest);
            ProductResponse updatedProduct = productService.updateProduct(id, productRequest);
            return ResponseEntity.ok(updatedProduct);
        } catch (IllegalArgumentException e) {
            logger.error("Error updating product with id {}", id, e);
            return ResponseEntity.badRequest().body(new ErrorResponse("Failed to update product: " + e.getMessage()));
        } catch (Exception e) {
            logger.error("Error updating product with id {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorResponse("Server error: " + e.getMessage()));
        }
    }

    @DeleteMapping("/product/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/product/recommendations")
    public ResponseEntity<List<ProductResponse>> getRecommendedProducts(
            @RequestParam Long userId) {
        try {
            logger.info("Fetching recommended products for userId: {}", userId);
            List<ProductResponse> recommendations = productService.getRecommendedProducts(userId);
            return ResponseEntity.ok(recommendations);
        } catch (Exception e) {
            logger.error("Error fetching recommended products for userId {}", userId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @PutMapping("/product/{id}/discount")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateProductDiscount(
            @PathVariable Long id,
            @RequestBody DiscountRequest discountRequest) {
        try {
            logger.info("Updating discount for product with id {}: {}", id, discountRequest.getDiscountPercentage());

            // Kiểm tra discountPercentage
            Double discountPercentage = discountRequest.getDiscountPercentage();
            if (discountPercentage == null || discountPercentage < 0) {
                return ResponseEntity.badRequest()
                        .body(new ErrorResponse("Phần trăm giảm giá không hợp lệ. Phải lớn hơn hoặc bằng 0."));
            }
            if (discountPercentage > 50) {
                return ResponseEntity.badRequest()
                        .body(new ErrorResponse("Phần trăm giảm giá không được vượt quá 50%."));
            }

            ProductResponse updatedProduct = productService.updateDiscount(id, discountPercentage);

            notifyAllUsers(updatedProduct);

            return ResponseEntity.ok(updatedProduct);

        } catch (IllegalArgumentException e) {
            logger.error("Error updating discount for product with id {}", id, e);
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Failed to update discount: " + e.getMessage()));
        } catch (Exception e) {
            logger.error("Error updating discount for product with id {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Server error: " + e.getMessage()));
        }
    }

    private void notifyAllUsers(ProductResponse product) {
        List<Long> userIds = userRepository.findAll().stream().map(User::getId).toList();
        String title = "Khuyến mãi đặc biệt từ PNTShop!";
        String body = String.format(
                "Sản phẩm \"%s\" đang có chương trình giảm giá %s%%! Giá gốc: %s VNĐ, Giá mới: %s VNĐ. Nhanh tay mua sắm ngay hôm nay!",
                product.getTitle(),
                product.getDiscountPercentage(),
                product.getOriginalPrice() != null ? product.getOriginalPrice().toString() : "N/A",
                product.getPrice()
        );
    
        for (Long userId : userIds) {
            notificationService.sendNotification(userId, title, body);
        }
    }

    static class DiscountRequest {
        private Double discountPercentage;

        public Double getDiscountPercentage() {
            return discountPercentage;
        }

        public void setDiscountPercentage(Double discountPercentage) {
            this.discountPercentage = discountPercentage;
        }
    }

    class ErrorResponse {
        private String message;
    
        public ErrorResponse(String message) {
            this.message = message;
        }
    
        public String getMessage() {
            return message;
        }
    
        public void setMessage(String message) {
            this.message = message;
        }
    }
}