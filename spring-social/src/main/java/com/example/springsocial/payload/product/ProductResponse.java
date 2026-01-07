package com.example.springsocial.payload.product;

import java.util.List;

import com.example.springsocial.payload.review.ReviewResponse;

public class ProductResponse {
    private Long id;
    private String title;
    private String description;
    private Double originalPrice; // Giá gốc
    private Double price; // Giá bán hiện tại
    private Double importPrice; // Giá nhập
    private double discountPercentage;
    private double rating;
    private int stock;
    private String thumbnail;
    private List<String> images;
    private Long categoryId;
    private String categoryName;
    private Long brandId;
    private String brandName;

    private List<ReviewResponse> reviews;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Double getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(Double originalPrice) { this.originalPrice = originalPrice; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public Double getImportPrice() { return importPrice; }
    public void setImportPrice(Double importPrice) { this.importPrice = importPrice; }
    public double getDiscountPercentage() { return discountPercentage; }
    public void setDiscountPercentage(double discountPercentage) { this.discountPercentage = discountPercentage; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public String getThumbnail() { return thumbnail; }
    public void setThumbnail(String thumbnail) { this.thumbnail = thumbnail; }
    public List<String> getImages() { return images; }
    public void setImages(List<String> images) { this.images = images; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public Long getBrandId() { return brandId; }
    public void setBrandId(Long brandId) { this.brandId = brandId; }
    public String getBrandName() { return brandName; }
    public void setBrandName(String brandName) { this.brandName = brandName; }
    public List<ReviewResponse> getReviews() { return reviews; } // Getter
    public void setReviews(List<ReviewResponse> reviews) { this.reviews = reviews; } // Setter
}