package com.frontdash.backend.repository;

import com.frontdash.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, String> {
    
    // Find all orders for a restaurant
    List<Order> findByRestaurantId(String restaurantId);
    
    // Count orders for a restaurant
    @Query("SELECT COUNT(o) FROM Order o WHERE o.restaurantId = :restaurantId")
    Long countByRestaurantId(@Param("restaurantId") String restaurantId);
    
    // Sum total revenue for a restaurant
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.restaurantId = :restaurantId")
    Double sumTotalAmountByRestaurantId(@Param("restaurantId") String restaurantId);
    
    // Find average order value for a restaurant
    @Query("SELECT COALESCE(AVG(o.totalAmount), 0) FROM Order o WHERE o.restaurantId = :restaurantId")
    Double findAverageOrderValueByRestaurantId(@Param("restaurantId") String restaurantId);
    
    // Find orders by status for a restaurant
    List<Order> findByRestaurantIdAndOrderStatus(String restaurantId, String orderStatus);
    
    // Count orders by status for a restaurant
    @Query("SELECT COUNT(o) FROM Order o WHERE o.restaurantId = :restaurantId AND o.orderStatus = :orderStatus")
    Long countByRestaurantIdAndOrderStatus(@Param("restaurantId") String restaurantId, @Param("orderStatus") String orderStatus);
}