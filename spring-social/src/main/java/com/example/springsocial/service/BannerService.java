package com.example.springsocial.service;

import com.example.springsocial.model.Banner;
import com.example.springsocial.repository.BannerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BannerService {

    @Autowired
    private BannerRepository bannerRepository;

    // Lấy tất cả banner
    public List<Banner> getAllBanners() {
        return bannerRepository.findAll();
    }

    // Thêm banner mới
    public Banner createBanner(String imageUrl) {
        Banner banner = new Banner();
        banner.setImage(imageUrl);
        return bannerRepository.save(banner);
    }

    // Cập nhật banner
    public Banner updateBanner(Long id, String imageUrl) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Banner not found with id: " + id));
        banner.setImage(imageUrl);
        return bannerRepository.save(banner);
    }

    // Xóa banner
    public void deleteBanner(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Banner not found with id: " + id));
        bannerRepository.delete(banner);
    }

    // Tìm banner theo id (dùng để kiểm tra tồn tại)
    public Optional<Banner> findById(Long id) {
        return bannerRepository.findById(id);
    }
}