package com.example.springsocial.repository;

import com.example.springsocial.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Map;

import javax.persistence.LockModeType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findAll(Pageable pageable);
    @Query("SELECT p FROM Product p WHERE p.category.id IN :categoryIds")
    List<Product> findByCategoryIdIn(@Param("categoryIds") List<Long> categoryIds);

    // Nếu bạn muốn sắp xếp theo rating
    List<Product> findAllByOrderByRatingDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id IN :ids")
    List<Product> findByIdInForUpdate(@Param("ids") List<Long> ids);

    @Modifying
    @Query(value = "UPDATE product p SET p.stock = p.stock - :quantities WHERE p.id = :id", nativeQuery = true)
    void reduceStockBatch(@Param("id") Long id, @Param("quantities") Integer quantities);

    @Modifying
    @Query(value = "UPDATE product p SET p.stock = p.stock + :quantities WHERE p.id = :id", nativeQuery = true)
    void increaseStockBatch(@Param("id") Long id, @Param("quantities") Integer quantities);

    default void reduceStockBatch(Map<Long, Integer> productQuantities) {
        for (Map.Entry<Long, Integer> entry : productQuantities.entrySet()) {
            reduceStockBatch(entry.getKey(), entry.getValue());
        }
    }

    default void increaseStockBatch(Map<Long, Integer> productQuantities) {
        for (Map.Entry<Long, Integer> entry : productQuantities.entrySet()) {
            increaseStockBatch(entry.getKey(), entry.getValue());
        }
    }

    @Query("SELECT p FROM Product p JOIN FETCH p.category JOIN FETCH p.brand")
    List<Product> findAllWithCategoryAndBrand();
}