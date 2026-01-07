package com.example.springsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.springsocial.model.Brand;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    
}
