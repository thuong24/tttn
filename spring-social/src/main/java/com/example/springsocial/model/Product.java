package com.example.springsocial.model;

import javax.persistence.*;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import lombok.Data;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Data
@Table(name = "product")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;
    private Double price;
    private Double discountPercentage;
    private int stock;
    private int importStock;
    private Double rating;

    private Double originalPrice;
    private Double importPrice;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @JsonBackReference("category-products")
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "brand_id")
    @JsonBackReference("brand-products")
    private Brand brand;


    private String thumbnail;

    @ElementCollection(fetch = FetchType.EAGER)
    @Column(name = "images", columnDefinition = "LONGTEXT")
    private List<String> images;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL)
    @JsonManagedReference
    private List<Review> reviews;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
    

    public Long getCategoryId() {
        return category != null ? category.getId() : null;
    }

    public Long getBrandId() {
        return brand != null ? brand.getId() : null;
    }

    public void updateRating() {
        if (reviews == null || reviews.isEmpty()) {
            this.rating = 0.0;
        } else {
            double sum = reviews.stream().mapToDouble(review -> review.getRating().doubleValue()).sum();
            double average = sum / reviews.size();
            BigDecimal bd = BigDecimal.valueOf(average)
                .setScale(1, RoundingMode.HALF_UP);
            this.rating = bd.doubleValue();
        }
    }
}
