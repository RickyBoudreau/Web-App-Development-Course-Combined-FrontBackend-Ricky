// src/db/DatabaseInterface.js
const BASE_URL = 'http://localhost:8080/api';
const RESTAURANT_ID = 'rest-001';

const DatabaseInterface = {
  async getRestaurantInfo() {
    try {
      const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const restaurantData = await response.json();
      
      // Get withdrawal status
      const statusResponse = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}/status`);
      let status = 'approved';
      
      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        status = statusData.status === 'pending' ? 'pending' : 'approved';
      }
      
      // Use exact field names from backend
      return {
        id: restaurantData.restaurantId,
        name: restaurantData.restaurantName,
        status: status,
        phone: restaurantData.phone,
        email: restaurantData.email,
        contactPerson: restaurantData.humanContactName,
        address: {
          street: restaurantData.street,
          city: restaurantData.city,
          state: restaurantData.state,
          zip: restaurantData.zip
        }
      };
    } catch (error) {
      console.error('Error fetching restaurant info:', error);
      throw error;
    }
  },

  async getStatistics() {
    try {
      const response = await fetch(`${BASE_URL}/statistics/restaurant/${RESTAURANT_ID}`);
    
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    
      const statsData = await response.json();
    
      console.log('Raw stats from backend:', statsData); // Debug log
    
      // Map backend topItems format to frontend format
      const topItems = Array.isArray(statsData.topItems) ? statsData.topItems.map(item => ({
        name: item.name || 'Unknown Item',
        count: item.count || 0,
        percentage: item.percentage || 0 // This is used for the proportion bars
      })) : [];
    
      return {
        totalOrders: statsData.totalOrders || 0,
        meanOrderSize: statsData.averageOrderSize || 0,
        meanOrderCost: statsData.averageOrderValue || 0,
        totalRevenue: statsData.revenue || 0,
        topItems: topItems
      };
    } catch (error) {
      console.error('Error fetching statistics:', error);
      return {
        totalOrders: 0,
        meanOrderSize: 0,
        meanOrderCost: 0,
        totalRevenue: 0,
        topItems: []
      };
    }  
  },

  async getMenuItems() {
    try {
      const response = await fetch(`${BASE_URL}/menu/restaurant/${RESTAURANT_ID}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching menu items:', error);
      throw error;
    }
  },

  async getOperatingHours() {
    try {
      const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/hours`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching operating hours:', error);
      throw error;
    }
  },

  async updateContactInfo(contactData) {
    try {
      const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/contact-info`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactData)
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error updating contact info:', error);
      throw error;
    }
  },

  async updateAddress(addressData) {
    try {
      const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/address`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addressData)
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error updating address:', error);
      throw error;
    }
  },

  async createMenuItem(menuItemData) {
    try {
      const response = await fetch(`${BASE_URL}/menu/restaurant/${RESTAURANT_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(menuItemData)
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error creating menu item:', error);
      throw error;
    }
  },

  async updateMenuItem(menuItemId, menuItemData) {
    try {
      const response = await fetch(`${BASE_URL}/menu/${menuItemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(menuItemData)
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error updating menu item:', error);
      throw error;
    }
  },

  async deleteMenuItem(menuItemId) {
    try {
      const response = await fetch(`${BASE_URL}/menu/${menuItemId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.text();
    } catch (error) {
      console.error('Error deleting menu item:', error);
      throw error;
    }
  },

  async toggleMenuItemAvailability(menuItemId) {
    try {
      const response = await fetch(`${BASE_URL}/menu/${menuItemId}/availability`, {
        method: 'PATCH'
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error toggling menu item availability:', error);
      throw error;
    }
  },

  async requestWithdrawal(description) {
    try {
      const response = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description })
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error requesting withdrawal:', error);
      throw error;
    }
  },

  async cancelWithdrawal() {
    try {
      const response = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}/request`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error canceling withdrawal:', error);
      throw error;
    }
  },

  async hasPendingWithdrawal() {
    try {
      const response = await fetch(`${BASE_URL}/withdrawals/restaurant/${RESTAURANT_ID}/has-pending`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      return data.hasPending;
    } catch (error) {
      console.error('Error checking pending withdrawal:', error);
      throw error;
    }
  }
};

export default DatabaseInterface;