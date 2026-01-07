package com.example.springsocial.payload.product;

import java.util.List;

import javax.validation.constraints.NotNull;

public class ProductRequest {
    private String title;
    private String description;
    private Double originalPrice;
    private double price;
    private Double importPrice;
    private double discountPercentage;
    private int stock;
    @NotNull(message = "Category ID is required")
    private Long categoryId;
    @NotNull(message = "Brand ID is required")
    private Long brandId;
    private String thumbnail;
    private List<String> images;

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
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public Long getBrandId() { return brandId; }
    public void setBrandId(Long brandId) { this.brandId = brandId; }
    public String getThumbnail() { return thumbnail; }
    public void setThumbnail(String thumbnail) { this.thumbnail = thumbnail; }
    public List<String> getImages() { return images; }
    public void setImages(List<String> images) { this.images = images; }
}