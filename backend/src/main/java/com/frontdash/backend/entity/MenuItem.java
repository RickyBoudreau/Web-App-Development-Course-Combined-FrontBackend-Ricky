package com.frontdash.backend.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore; // Add this import
import java.math.BigDecimal;

@Entity
@Table(name = "menu_items")
public class MenuItem {
    @Id
    @Column(name = "menu_item_id")
    private String menuItemId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    @JsonIgnore
    private Restaurant restaurant;
    
    private String category;

    // Used to "soft delete" things, since we still need to have records of what items sold how well for revenue calculations
    @Column(name = "is_deleted", columnDefinition = "BOOLEAN DEFAULT FALSE")
    private Boolean isDeleted = false;    

    @Column(name = "food_name", nullable = false)
    private String foodName;
    
    @Column(name = "food_description", columnDefinition = "TEXT")
    private String foodDescription;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    
    @Column(name = "is_available")
    private Boolean isAvailable = true;
    
    @Column(name = "item_picture_ref", columnDefinition = "TEXT")
    private String itemPictureRef;
    
    @Column(columnDefinition = "TEXT")
    private String allergens;
    
    // Constructors
    public MenuItem() {}
    
    public MenuItem(String menuItemId, Restaurant restaurant, String foodName, BigDecimal price) {
        this.menuItemId = menuItemId;
        this.restaurant = restaurant;
        this.foodName = foodName;
        this.price = price;
    }
    
    // Getters and Setters
    public String getMenuItemId() { return menuItemId; }
    public void setMenuItemId(String menuItemId) { this.menuItemId = menuItemId; }
    
    public Restaurant getRestaurant() { return restaurant; }
    public void setRestaurant(Restaurant restaurant) { this.restaurant = restaurant; }
    
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    
    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }
    
    public String getFoodDescription() { return foodDescription; }
    public void setFoodDescription(String foodDescription) { this.foodDescription = foodDescription; }
    
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    
    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }
    
    public String getItemPictureRef() { return itemPictureRef; }
    public void setItemPictureRef(String itemPictureRef) { this.itemPictureRef = itemPictureRef; }
    
    public String getAllergens() { return allergens; }
    public void setAllergens(String allergens) { this.allergens = allergens; }

    public Boolean getIsDeleted() {
        return isDeleted;
    }
    public void setIsDeleted(Boolean isDeleted) {
        this.isDeleted = isDeleted;
    }
}