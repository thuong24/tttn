package com.example.springsocial.controller;

import com.example.springsocial.model.Brand;
import com.example.springsocial.payload.brand.BrandResponse;
import com.example.springsocial.service.BrandService;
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
public class BrandController {

    @Autowired
    private BrandService brandService;

    // Convert entity to DTO
    private BrandResponse convertToResponse(Brand brand) {
        BrandResponse response = new BrandResponse();
        response.setId(brand.getId());
        response.setName(brand.getName());
        response.setImageUrl(brand.getImageUrl());
        return response;
    }

    // GET all brands
    @GetMapping("/brands")
    public ResponseEntity<List<BrandResponse>> getAllBrands() {
        List<Brand> brands = brandService.findAll();
        List<BrandResponse> response = brands.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // GET brand by id
    @GetMapping("/brands/{id}")
    public ResponseEntity<BrandResponse> getBrandById(@PathVariable Long id) {
        Brand brand = brandService.findById(id)
            .orElseThrow(() -> new RuntimeException("Brand not found with id: " + id));
        return new ResponseEntity<>(convertToResponse(brand), HttpStatus.OK);
    }

    // POST create new brand
    @PostMapping("/brand")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BrandResponse> createBrand(@RequestBody Brand brand) {
        Brand savedBrand = brandService.save(brand);
        return new ResponseEntity<>(convertToResponse(savedBrand), HttpStatus.CREATED);
    }

    // PUT update brand
    @PutMapping("/brand/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BrandResponse> updateBrand(@PathVariable Long id, 
                                                   @RequestBody Brand brandDetails) {
        Brand brand = brandService.findById(id)
            .orElseThrow(() -> new RuntimeException("Brand not found with id: " + id));
        
        brand.setName(brandDetails.getName());
        brand.setImageUrl(brandDetails.getImageUrl());
        
        Brand updatedBrand = brandService.save(brand);
        return new ResponseEntity<>(convertToResponse(updatedBrand), HttpStatus.OK);
    }

    // DELETE brand
    @DeleteMapping("/brand/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteBrand(@PathVariable Long id) {
        try {
            Brand brand = brandService.findById(id)
                .orElseThrow(() -> new RuntimeException("Brand not found with id: " + id));

            if (brand.getProducts() != null && !brand.getProducts().isEmpty()) {
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("error", "Không thể xóa thương hiệu");
                errorResponse.put("message", "Thương hiệu này có các sản phẩm liên quan. Vui lòng xóa sản phẩm trước.");
                return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
            }

            brandService.delete(brand);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Xoá thương hiệu thành công");
            return new ResponseEntity<>(response, HttpStatus.OK);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Xoá thương hiệu thất bại");
            errorResponse.put("message", e.getMessage());
            return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}