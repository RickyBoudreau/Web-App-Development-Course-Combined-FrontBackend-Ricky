package com.frontdash.backend.repository;

import com.frontdash.backend.entity.MenuItem;
import com.frontdash.backend.entity.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, String> {
    
    // Find all non-deleted menu items for a restaurant
    List<MenuItem> findByRestaurantAndIsDeletedFalse(Restaurant restaurant);
    
    // Find all non-deleted menu items for a restaurant by restaurant ID
    @Query("SELECT mi FROM MenuItem mi WHERE mi.restaurant.restaurantId = :restaurantId AND mi.isDeleted = false")
    List<MenuItem> findByRestaurantIdAndIsDeletedFalse(@Param("restaurantId") String restaurantId);
    
    // Find available non-deleted menu items for a restaurant
    List<MenuItem> findByRestaurantAndIsAvailableTrueAndIsDeletedFalse(Restaurant restaurant);
    
    // Find non-deleted menu items by category for a restaurant
    List<MenuItem> findByRestaurantAndCategoryAndIsDeletedFalse(Restaurant restaurant, String category);
    
    // Find non-deleted menu items by name (partial match) for a restaurant
    List<MenuItem> findByRestaurantAndFoodNameContainingIgnoreCaseAndIsDeletedFalse(Restaurant restaurant, String foodName);
    
    // Find available non-deleted menu items by category
    List<MenuItem> findByRestaurantAndCategoryAndIsAvailableTrueAndIsDeletedFalse(Restaurant restaurant, String category);
    
    // Count non-deleted menu items for a restaurant
    long countByRestaurantAndIsDeletedFalse(Restaurant restaurant);
    
    // Find a specific non-deleted menu item by ID
    @Query("SELECT mi FROM MenuItem mi WHERE mi.menuItemId = :menuItemId AND mi.isDeleted = false")
    Optional<MenuItem> findByMenuItemIdAndIsDeletedFalse(@Param("menuItemId") String menuItemId);
    
    // Soft delete all menu items for a restaurant (mark as deleted instead of actually deleting)
    @Modifying
    @Query("UPDATE MenuItem mi SET mi.isDeleted = true, mi.isAvailable = false WHERE mi.restaurant.restaurantId = :restaurantId")
    void softDeleteByRestaurantId(@Param("restaurantId") String restaurantId);
    
    // Update availability status for a non-deleted menu item
    @Modifying
    @Query("UPDATE MenuItem mi SET mi.isAvailable = :isAvailable WHERE mi.menuItemId = :menuItemId AND mi.isDeleted = false")
    void updateAvailability(@Param("menuItemId") String menuItemId, @Param("isAvailable") Boolean isAvailable);
    
    // ====== KEEP THESE ORIGINAL METHODS FOR BACKWARD COMPATIBILITY ======
    // You can remove these once everything is working with soft delete
    
    // Find all menu items for a restaurant (including deleted - use with caution)
    List<MenuItem> findByRestaurant(Restaurant restaurant);
    
    // Find all menu items for a restaurant by restaurant ID (including deleted - use with caution)
    @Query("SELECT mi FROM MenuItem mi WHERE mi.restaurant.restaurantId = :restaurantId")
    List<MenuItem> findByRestaurantId(@Param("restaurantId") String restaurantId);
    
    // Find available menu items for a restaurant (including deleted - use with caution)
    List<MenuItem> findByRestaurantAndIsAvailableTrue(Restaurant restaurant);
    
    // Find menu items by category for a restaurant (including deleted - use with caution)
    List<MenuItem> findByRestaurantAndCategory(Restaurant restaurant, String category);
    
    // Find menu items by name (partial match) for a restaurant (including deleted - use with caution)
    List<MenuItem> findByRestaurantAndFoodNameContainingIgnoreCase(Restaurant restaurant, String foodName);
    
    // Delete all menu items for a restaurant (hard delete - use with caution)
    @Modifying
    @Query("DELETE FROM MenuItem mi WHERE mi.restaurant.restaurantId = :restaurantId")
    void deleteByRestaurantId(@Param("restaurantId") String restaurantId);
}