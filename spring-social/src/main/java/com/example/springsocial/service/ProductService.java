package com.example.springsocial.service;

import com.example.springsocial.model.OrderItem;
import com.example.springsocial.payload.product.ProductRequest;
import com.example.springsocial.payload.product.ProductResponse;
import java.util.List;

import org.springframework.data.domain.Page;

public interface ProductService {

    List<ProductResponse> getAllProducts();
    Page<ProductResponse> getAllProductsWithPagination(int limit, int skip);
    ProductResponse getProductById(Long id);
    ProductResponse createProduct(ProductRequest productRequest);
    ProductResponse updateProduct(Long id, ProductRequest productRequest);
    void deleteProduct(Long id);
    List<ProductResponse> getRecommendedProducts(Long userId);
    ProductResponse updateDiscount(Long id, Double discountPercentage);
    void reduceStockBatch(List<OrderItem> orderItems);
    void increaseStockBatch(List<OrderItem> orderItems);
    List<ProductResponse> getLatestProducts(int limit);
}