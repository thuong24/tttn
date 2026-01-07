package com.example.springsocial.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.springsocial.model.Banner;

public interface BannerRepository extends JpaRepository<Banner, Long> {
}

