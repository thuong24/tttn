package com.example.springsocial.controller;

import com.example.springsocial.model.Category;
import com.example.springsocial.payload.category.CategoryResponse;
import com.example.springsocial.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    // DTO để trả về response
    private CategoryResponse convertToResponse(Category category) {
        CategoryResponse response = new CategoryResponse();
        response.setId(category.getId());
        response.setName(category.getName());
        response.setImageUrl(category.getImageUrl());
        return response;
    }

    // GET tất cả categories
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {
        List<Category> categories = categoryService.findAll();
        List<CategoryResponse> response = categories.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // GET category theo id
    @GetMapping("/categories/{id}")
    public ResponseEntity<CategoryResponse> getCategoryById(@PathVariable Long id) {
        Category category = categoryService.findById(id)
            .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
        return new ResponseEntity<>(convertToResponse(category), HttpStatus.OK);
    }

    // POST tạo mới category
    @PostMapping("/categorie")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryResponse> createCategory(@RequestBody Category category) {
        Category savedCategory = categoryService.save(category);
        return new ResponseEntity<>(convertToResponse(savedCategory), HttpStatus.CREATED);
    }

    // PUT cập nhật category
    @PutMapping("/categorie/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryResponse> updateCategory(@PathVariable Long id, 
                                                         @RequestBody Category categoryDetails) {
        Category category = categoryService.findById(id)
            .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
        
        category.setName(categoryDetails.getName());
        category.setImageUrl(categoryDetails.getImageUrl());
        
        Category updatedCategory = categoryService.save(category);
        return new ResponseEntity<>(convertToResponse(updatedCategory), HttpStatus.OK);
    }

    // DELETE category
    @DeleteMapping("/categorie/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteCategory(@PathVariable Long id) {
        try {
            Category category = categoryService.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));

            if (category.getProducts() != null && !category.getProducts().isEmpty()) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Cannot delete category");
                errorResponse.put("message", "This category has associated products. Please delete the products first.");
                return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
            }

            categoryService.delete(category);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Category deleted successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to delete category");
            errorResponse.put("message", e.getMessage());
            return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}