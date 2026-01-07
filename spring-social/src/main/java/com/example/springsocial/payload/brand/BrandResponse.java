package com.example.springsocial.payload.brand;

import lombok.Data;

@Data
public class BrandResponse {
    private Long id;
    private String name;
    private String imageUrl;
}