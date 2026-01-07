package com.example.springsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.springsocial.model.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    
}
