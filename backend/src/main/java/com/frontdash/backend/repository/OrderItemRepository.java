package com.frontdash.backend.repository;

import com.frontdash.backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, String> {
    
    // Calculate total items sold for a restaurant
    @Query("SELECT COALESCE(SUM(oi.quantity), 0) FROM OrderItem oi " +
           "WHERE oi.orderId IN (SELECT o.orderId FROM Order o WHERE o.restaurantId = :restaurantId)")
    Long sumTotalItemsByRestaurantId(@Param("restaurantId") String restaurantId);
    
    // Count distinct orders that have order items for a restaurant
    @Query("SELECT COUNT(DISTINCT oi.orderId) FROM OrderItem oi " +
           "WHERE oi.orderId IN (SELECT o.orderId FROM Order o WHERE o.restaurantId = :restaurantId)")
    Long countDistinctOrdersWithItemsByRestaurantId(@Param("restaurantId") String restaurantId);

    // Add this method to OrderItemRepository
    @Query(value = "SELECT mi.food_name, SUM(oi.quantity) as total_sold " +
           "FROM order_items oi " +
           "JOIN menu_items mi ON oi.menu_item_id = mi.menu_item_id " +
           "JOIN orders o ON oi.order_id = o.order_id " +
           "WHERE o.restaurant_id = :restaurantId " +
           "GROUP BY mi.menu_item_id, mi.food_name " +
           "ORDER BY total_sold DESC " +
           "LIMIT 5", nativeQuery = true)
    List<Object[]> findTopMenuItemsByRestaurantId(@Param("restaurantId") String restaurantId);
}