package com.example.springsocial.util;

import java.util.ArrayList;

import com.example.springsocial.model.Product;
import com.example.springsocial.payload.product.ProductResponse;

public class MappingUtil {
    public static Product mapToProduct(ProductResponse productResponse) {
        Product product = new Product();
        product.setId(productResponse.getId());
        product.setTitle(productResponse.getTitle());
        product.setDescription(productResponse.getDescription());
        product.setPrice(productResponse.getPrice());
        product.setDiscountPercentage(productResponse.getDiscountPercentage());
        product.setStock(productResponse.getStock());
        product.setThumbnail(productResponse.getThumbnail());
        product.setImages(productResponse.getImages() != null ? new ArrayList<>(productResponse.getImages()) : new ArrayList<>());
        // Không ánh xạ reviews để tránh lazy loading
        return product;
    }
}