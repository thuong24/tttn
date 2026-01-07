package com.example.springsocial.service.impl;

import com.example.springsocial.exception.ResourceNotFoundException;
import com.example.springsocial.model.Product;
import com.example.springsocial.model.Review;
import com.example.springsocial.model.Category;
import com.example.springsocial.model.Order;
import com.example.springsocial.model.OrderItem;
import com.example.springsocial.model.Brand;
import com.example.springsocial.payload.product.ProductElasticsearchDTO;
import com.example.springsocial.payload.product.ProductRequest;
import com.example.springsocial.payload.product.ProductResponse;
import com.example.springsocial.payload.review.ReviewResponse;
import com.example.springsocial.repository.ProductRepository;
import com.example.springsocial.service.ProductService;
import com.example.springsocial.repository.CategoryRepository;
import com.example.springsocial.repository.OrderRepository;
import com.example.springsocial.repository.BrandRepository;
import org.elasticsearch.action.bulk.BulkRequest;
import org.elasticsearch.action.bulk.BulkResponse;
import org.elasticsearch.action.delete.DeleteRequest;
import org.elasticsearch.action.index.IndexRequest;
import org.elasticsearch.client.RequestOptions;
import org.elasticsearch.client.RestHighLevelClient;
import org.elasticsearch.common.xcontent.XContentType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.ObjectMapper;

import javax.annotation.PostConstruct;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/sync")
@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private RestHighLevelClient client;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private ReviewResponse convertToReviewResponse(Review review) {
        ReviewResponse response = new ReviewResponse();
        response.setId(review.getId());
        response.setUserId(review.getUser().getId());
        response.setReviewerName(review.getUser().getName());
        response.setRating(review.getRating());
        response.setComment(review.getComment());
        response.setAvatar(review.getUser().getImageUrl());
        response.setDate(review.getDate());
        return response;
    }

    private ProductResponse convertToProductResponse(Product product) {
        ProductResponse response = new ProductResponse();
        response.setId(product.getId());
        response.setTitle(product.getTitle());
        response.setDescription(product.getDescription());
        response.setOriginalPrice(product.getOriginalPrice());
        response.setPrice(product.getPrice());
        response.setImportPrice(product.getImportPrice());
        response.setDiscountPercentage(product.getDiscountPercentage());
        response.setRating(product.getRating());
        response.setStock(product.getStock());
        response.setThumbnail(product.getThumbnail());
        response.setImages(product.getImages());
        if (product.getCategory() != null) {
            response.setCategoryId(product.getCategory().getId());
        }
        if (product.getBrand() != null) {
            response.setBrandId(product.getBrand().getId());
            response.setBrandName(product.getBrand().getName());
        }
        if (product.getReviews() != null && !product.getReviews().isEmpty()) {
            response.setReviews(product.getReviews().stream()
                    .map(this::convertToReviewResponse)
                    .collect(Collectors.toList()));
        }
        return response;
    }

    // Đồng bộ khi khởi động
    @PostConstruct
    public void syncProductsToElasticsearch() throws IOException {
        List<Product> products = productRepository.findAll();
        BulkRequest bulkRequest = new BulkRequest();
        for (Product product : products) {
            ProductElasticsearchDTO dto = new ProductElasticsearchDTO(product);
            IndexRequest indexRequest = new IndexRequest("products")
                .id(dto.getId().toString())
                .source(objectMapper.writeValueAsString(dto), XContentType.JSON);
            bulkRequest.add(indexRequest);
        }
        if (!products.isEmpty()) {
            client.bulk(bulkRequest, RequestOptions.DEFAULT);
        }
        System.out.println("Synced " + products.size() + " products to Elasticsearch on startup");
    }

    @GetMapping("/products")
    public String syncProductsManually() {
        try {
            List<Product> products = productRepository.findAll();
            BulkRequest bulkRequest = new BulkRequest();
            for (Product product : products) {
                ProductElasticsearchDTO dto = new ProductElasticsearchDTO(product);
                IndexRequest indexRequest = new IndexRequest("products")
                    .id(dto.getId().toString())
                    .source(objectMapper.writeValueAsString(dto), XContentType.JSON);
                bulkRequest.add(indexRequest);
            }
            if (!products.isEmpty()) {
                BulkResponse bulkResponse = client.bulk(bulkRequest, RequestOptions.DEFAULT);
                if (bulkResponse.hasFailures()) {
                    return "Bulk indexing failed: " + bulkResponse.buildFailureMessage();
                }
            }
            return "Manually synced " + products.size() + " products to Elasticsearch";
        } catch (IOException e) {
            return "Failed to sync products to Elasticsearch: " + e.getMessage();
        }
    }

    @Transactional
    public void reduceStockBatch(List<OrderItem> orderItems) {
        Map<Long, Integer> productQuantities = new HashMap<>();
        for (OrderItem item : orderItems) {
            productQuantities.merge(item.getProduct().getId(), item.getQuantity(), Integer::sum);
        }

        List<Long> productIds = productQuantities.keySet().stream().collect(Collectors.toList());
        List<Product> products = productRepository.findByIdInForUpdate(productIds);
        if (products.size() != productIds.size()) {
            throw new RuntimeException("Một hoặc nhiều sản phẩm không tồn tại: " + productIds);
        }

        for (Product product : products) {
            int requiredQuantity = productQuantities.get(product.getId());
            if (product.getStock() < requiredQuantity) {
                throw new RuntimeException("Số lượng tồn kho không đủ cho sản phẩm: " + product.getTitle() +
                        ". Hiện tại: " + product.getStock() + ", Yêu cầu: " + requiredQuantity);
            }
        }

        productRepository.reduceStockBatch(productQuantities);
    }

    @Transactional
    public void increaseStockBatch(List<OrderItem> orderItems) {
        Map<Long, Integer> productQuantities = new HashMap<>();
        for (OrderItem item : orderItems) {
            productQuantities.merge(item.getProduct().getId(), item.getQuantity(), Integer::sum);
        }

        List<Long> productIds = productQuantities.keySet().stream().collect(Collectors.toList());
        List<Product> products = productRepository.findByIdInForUpdate(productIds);
        if (products.size() != productIds.size()) {
            throw new RuntimeException("Một hoặc nhiều sản phẩm không tồn tại: " + productIds);
        }

        productRepository.increaseStockBatch(productQuantities);
    }

    @Override
    public List<ProductResponse> getAllProducts() {
        List<Product> products = productRepository.findAll();
        List<ProductResponse> productResponses = new ArrayList<>();
        for (Product product : products) {
            productResponses.add(convertToProductResponse(product));
        }
        return productResponses;
    }

    @Override
    public Page<ProductResponse> getAllProductsWithPagination(int limit, int skip) {
        int page = skip / limit;
        PageRequest pageRequest = PageRequest.of(page, limit);
        Page<Product> productPage = productRepository.findAll(pageRequest);
        List<ProductResponse> productResponses = productPage.getContent().stream()
                .map(this::convertToProductResponse)
                .collect(Collectors.toList());
        return new PageImpl<>(productResponses, pageRequest, productPage.getTotalElements());
    }

    @Override
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));
        return convertToProductResponse(product);
    }

    @Override
    public ProductResponse createProduct(ProductRequest productRequest) {
        Product product = new Product();
        product.setTitle(productRequest.getTitle());
        product.setDescription(productRequest.getDescription());
        product.setOriginalPrice(productRequest.getPrice());
        product.setPrice(productRequest.getPrice());
        product.setImportPrice(productRequest.getImportPrice());
        product.setDiscountPercentage(productRequest.getDiscountPercentage());
        product.setStock(productRequest.getStock());
        product.setImportStock(productRequest.getStock());
        product.setRating(0.0);
        product.setImages(productRequest.getImages() != null ? new ArrayList<>(productRequest.getImages()) : new ArrayList<>());
        product.setThumbnail(productRequest.getThumbnail());

        Category category = categoryRepository.findById(productRequest.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category", "id", productRequest.getCategoryId()));
        product.setCategory(category);

        Brand brand = brandRepository.findById(productRequest.getBrandId())
            .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", productRequest.getBrandId()));
        product.setBrand(brand);

        Product savedProduct = productRepository.save(product);

        // Đồng bộ với Elasticsearch
        try {
            ProductElasticsearchDTO dto = new ProductElasticsearchDTO(savedProduct);
            IndexRequest indexRequest = new IndexRequest("products")
                .id(dto.getId().toString())
                .source(objectMapper.writeValueAsString(dto), XContentType.JSON);
            client.index(indexRequest, RequestOptions.DEFAULT);
        } catch (IOException e) {
            System.err.println("Failed to sync product to Elasticsearch: " + e.getMessage());
        }

        return convertToProductResponse(savedProduct);
    }

    @Override
    public ProductResponse updateProduct(Long id, ProductRequest productRequest) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        product.setTitle(productRequest.getTitle());
        product.setDescription(productRequest.getDescription());
        product.setOriginalPrice(productRequest.getOriginalPrice());
        product.setPrice(productRequest.getPrice());
        product.setImportPrice(productRequest.getImportPrice());
        product.setDiscountPercentage(productRequest.getDiscountPercentage());
        product.setStock(productRequest.getStock());
        product.setImages(productRequest.getImages() != null ? new ArrayList<>(productRequest.getImages()) : new ArrayList<>());
        product.setThumbnail(productRequest.getThumbnail());

        if (productRequest.getCategoryId() != null) {
            Category category = categoryRepository.findById(productRequest.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", productRequest.getCategoryId()));
            product.setCategory(category);
        }

        if (productRequest.getBrandId() != null) {
            Brand brand = brandRepository.findById(productRequest.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", productRequest.getBrandId()));
            product.setBrand(brand);
        }

        Product updatedProduct = productRepository.save(product);

        // Đồng bộ với Elasticsearch
        try {
            ProductElasticsearchDTO dto = new ProductElasticsearchDTO(updatedProduct);
            IndexRequest indexRequest = new IndexRequest("products")
                .id(dto.getId().toString())
                .source(objectMapper.writeValueAsString(dto), XContentType.JSON);
            client.index(indexRequest, RequestOptions.DEFAULT);
        } catch (IOException e) {
            System.err.println("Failed to sync updated product to Elasticsearch: " + e.getMessage());
        }

        return convertToProductResponse(updatedProduct);
    }

    @Override
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        productRepository.delete(product);

        // Đồng bộ với Elasticsearch
        try {
            DeleteRequest deleteRequest = new DeleteRequest("products", id.toString());
            client.delete(deleteRequest, RequestOptions.DEFAULT);
        } catch (IOException e) {
            System.err.println("Failed to delete product from Elasticsearch: " + e.getMessage());
        }
    }

    @Override
    public List<ProductResponse> getRecommendedProducts(Long userId) {
        List<Order> orders = orderRepository.findByUserId(userId);
        List<ProductResponse> recommendations = new ArrayList<>();

        if (!orders.isEmpty()) {
            List<Long> categoryIds = orders.stream()
                    .flatMap(order -> order.getOrderItems().stream())
                    .map(orderItem -> orderItem.getProduct().getCategory().getId())
                    .distinct()
                    .collect(Collectors.toList());

            List<Product> recommendedProducts = productRepository.findByCategoryIdIn(categoryIds);

            List<Long> purchasedProductIds = orders.stream()
                    .flatMap(order -> order.getOrderItems().stream())
                    .map(orderItem -> orderItem.getProduct().getId())
                    .collect(Collectors.toList());

            recommendedProducts = recommendedProducts.stream()
                    .filter(product -> !purchasedProductIds.contains(product.getId()))
                    .limit(5)
                    .collect(Collectors.toList());

            recommendations = recommendedProducts.stream()
                    .map(this::convertToProductResponse)
                    .collect(Collectors.toList());
        }

        if (recommendations.isEmpty()) {
            List<Product> popularProducts = productRepository.findAll(Sort.by(Sort.Direction.DESC, "rating"))
                    .stream()
                    .limit(5)
                    .collect(Collectors.toList());
            recommendations = popularProducts.stream()
                    .map(this::convertToProductResponse)
                    .collect(Collectors.toList());
        }

        return recommendations;
    }

    public ProductResponse updateDiscount(Long id, Double discountPercentage) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        if (product.getOriginalPrice() == null) {
            product.setOriginalPrice(product.getPrice());
        }

        Double originalPrice = product.getPrice();

        BigDecimal originalPriceBD = BigDecimal.valueOf(originalPrice);
        BigDecimal discount = BigDecimal.valueOf(discountPercentage).divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
        BigDecimal discountFactor = BigDecimal.ONE.subtract(discount);
        BigDecimal newPriceBD = originalPriceBD.multiply(discountFactor);

        newPriceBD = newPriceBD.setScale(0, RoundingMode.HALF_UP);

        Double newPrice = newPriceBD.doubleValue();
        product.setPrice(newPrice);
        product.setDiscountPercentage(discountPercentage);

        Product updatedProduct = productRepository.save(product);
        // Đồng bộ với Elasticsearch
        try {
            ProductElasticsearchDTO dto = new ProductElasticsearchDTO(updatedProduct);
            IndexRequest indexRequest = new IndexRequest("products")
                    .id(dto.getId().toString())
                    .source(objectMapper.writeValueAsString(dto), XContentType.JSON);
            client.index(indexRequest, RequestOptions.DEFAULT);
        } catch (IOException e) {
            System.err.println("Failed to sync updated discount to Elasticsearch: " + e.getMessage());
        }

        return convertToProductResponse(updatedProduct);
    }

    @Override
    public List<ProductResponse> getLatestProducts(int limit) {
        PageRequest pageRequest = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        return productRepository.findAll(pageRequest)
                .getContent()
                .stream()
                .map(this::convertToProductResponse)
                .collect(Collectors.toList());
    }
}