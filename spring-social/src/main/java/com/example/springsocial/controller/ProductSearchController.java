package com.example.springsocial.controller;

import com.example.springsocial.payload.product.ProductSearchResponse;
import com.example.springsocial.service.ProductSearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductSearchController {

    @Autowired
    private ProductSearchService searchService;

    @GetMapping("/suggest")
    public List<String> suggest(@RequestParam String q) throws IOException {
        return searchService.suggest(q);
    }

    @GetMapping("/search")
    public List<ProductSearchResponse> search(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Double minPrice,
        @RequestParam(required = false) Double maxPrice,
        @RequestParam(required = false, defaultValue = "relevance") String sort
    ) throws IOException {
        return searchService.search(q, minPrice, maxPrice, sort);
    }

    @GetMapping("/filter")
    public List<ProductSearchResponse> filterProducts(
        @RequestParam(required = false) Double minPrice,
        @RequestParam(required = false) Double maxPrice,
        @RequestParam(required = false) Double minRating,
        @RequestParam(required = false, defaultValue = "relevance") String sort
    ) throws IOException {
        return searchService.filter(minPrice, maxPrice, minRating, sort);
    }

}