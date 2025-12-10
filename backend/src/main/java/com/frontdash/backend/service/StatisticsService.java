package com.frontdash.backend.service;

import com.frontdash.backend.entity.Restaurant;
import com.frontdash.backend.repository.MenuItemRepository;
import com.frontdash.backend.repository.OrderRepository;
import com.frontdash.backend.repository.OrderItemRepository;
import com.frontdash.backend.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatisticsService {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private WithdrawalService withdrawalService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    public Map<String, Object> getRestaurantStatistics(String restaurantId) {
        Map<String, Object> stats = new HashMap<>();
        
        // Basic restaurant info
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
            .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        
        // Menu statistics
        long totalMenuItems = menuItemRepository.countByRestaurantAndIsDeletedFalse(restaurant);
        long availableMenuItems = menuItemRepository.findByRestaurantAndIsAvailableTrueAndIsDeletedFalse(restaurant).size();
        
        // Withdrawal status
        String withdrawalStatus = withdrawalService.getWithdrawalStatus(restaurantId);
        
        // REAL ORDER STATISTICS
        Long totalOrders = orderRepository.countByRestaurantId(restaurantId);
        Double totalRevenue = orderRepository.sumTotalAmountByRestaurantId(restaurantId);
        Double averageOrderValue = orderRepository.findAverageOrderValueByRestaurantId(restaurantId);
        
        // Calculate completed orders
        Long completedOrders = orderRepository.countByRestaurantIdAndOrderStatus(restaurantId, "completed");
        
        // CORRECT CALCULATION: Avg Items per Order = Total Items Sold ÷ Total Orders
        Long totalItemsSold = orderItemRepository.sumTotalItemsByRestaurantId(restaurantId);
        Double averageItemsPerOrder = 0.0;
        
        if (totalOrders != null && totalOrders > 0 && totalItemsSold != null) {
            averageItemsPerOrder = totalItemsSold.doubleValue() / totalOrders;
        }
        
        // REAL TOP ITEMS CALCULATION
        List<Object[]> topItemsData = orderItemRepository.findTopMenuItemsByRestaurantId(restaurantId);
        List<Map<String, Object>> topItems = new ArrayList<>();
        
        // Calculate total for all top items to determine percentages
        int totalTopItemsSold = 0;
        for (Object[] itemData : topItemsData) {
            totalTopItemsSold += ((Number) itemData[1]).intValue();
        }
        
        for (Object[] itemData : topItemsData) {
            String itemName = (String) itemData[0];
            Integer itemCount = ((Number) itemData[1]).intValue();
            double percentage = totalTopItemsSold > 0 ? (itemCount.doubleValue() / totalTopItemsSold) * 100 : 0;
            
            Map<String, Object> item = new HashMap<>();
            item.put("name", itemName);
            item.put("count", itemCount);
            item.put("percentage", Math.round(percentage)); // Rounded percentage for display
            topItems.add(item);
        }
        
        // Debug logging
        System.out.println("=== CORRECTED STATISTICS DEBUG ===");
        System.out.println("Total Orders: " + totalOrders);
        System.out.println("Total Items Sold: " + totalItemsSold);
        System.out.println("Average Items Per Order: " + averageItemsPerOrder);
        System.out.println("Total Revenue: " + totalRevenue);
        System.out.println("Average Order Value: " + averageOrderValue);
        System.out.println("Completed Orders: " + completedOrders);
        System.out.println("=== TOP ITEMS DEBUG ===");
        for (Map<String, Object> item : topItems) {
            System.out.println(item.get("name") + ": " + item.get("count") + " (" + item.get("percentage") + "%)");
        }
        System.out.println("=================================");
        
        // Populate stats with REAL data
        stats.put("restaurantName", restaurant.getRestaurantName());
        stats.put("totalMenuItems", totalMenuItems);
        stats.put("availableMenuItems", availableMenuItems);
        stats.put("withdrawalStatus", withdrawalStatus);
        stats.put("forceClosed", restaurant.getForceClosed());
        
        // REAL order statistics
        stats.put("totalOrders", totalOrders != null ? totalOrders : 0);
        stats.put("completedOrders", completedOrders != null ? completedOrders : 0);
        stats.put("revenue", totalRevenue != null ? totalRevenue : 0.0);
        stats.put("averageOrderValue", averageOrderValue != null ? averageOrderValue : 0.0);
        stats.put("averageOrderSize", averageItemsPerOrder); // This is now correctly calculated
        
        // REAL top items data (replaces the placeholder)
        stats.put("topItems", topItems);
        
        return stats;
    }
}