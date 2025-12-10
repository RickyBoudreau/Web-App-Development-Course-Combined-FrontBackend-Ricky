// src/db/MenuSessionInterface.js
// Real API interface for menu items using Spring Boot backend

const BASE_URL = 'http://localhost:8080/api';
const RESTAURANT_ID = 'rest-001'; // Hardcoded as per your requirement

/**
 * EXTREMELY aggressive image compression - creates tiny thumbnails
 */
function compressImageAggressive(file) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = function() {
      // Ultra aggressive dimensions - tiny thumbnail
      const maxWidth = 150;  // Very small width
      const maxHeight = 150; // Very small height
      let width = img.width;
      let height = img.height;
      
      // Calculate new dimensions to fit within max bounds
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }
      
      // Force even smaller if needed
      if (width > 150) width = 150;
      if (height > 150) height = 150;
      
      canvas.width = width;
      canvas.height = height;
      
      // Apply compression with very low quality
      ctx.drawImage(img, 0, 0, width, height);
      
      // Try multiple quality levels to find the smallest
      let compressedBase64 = canvas.toDataURL('image/jpeg', 0.1); // Extremely low quality
      
      // If still too big, try even lower quality
      if (compressedBase64.length > 30000) {
        compressedBase64 = canvas.toDataURL('image/jpeg', 0.05); // Ultra low quality
      }
      
      // If STILL too big, reduce dimensions further
      if (compressedBase64.length > 30000) {
        canvas.width = Math.floor(width * 0.7);
        canvas.height = Math.floor(height * 0.7);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        compressedBase64 = canvas.toDataURL('image/jpeg', 0.05);
      }
      
      console.log('Aggressive compression results:', {
        original: `${img.width}x${img.height}`,
        compressed: `${canvas.width}x${canvas.height}`,
        base64Length: compressedBase64.length,
        fileSize: file.size
      });
      
      resolve(compressedBase64);
    };
    
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Convert file to base64 with nuclear-level compression
 */
async function fileToBase64(file) {
  console.log('Nuclear compression for:', file.name, 'Size:', file.size, 'bytes');
  return await compressImageAggressive(file);
}

/**
 * Alternative: Create a tiny placeholder image as fallback
 */
function createTinyPlaceholder() {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  
  // Create a simple colored rectangle
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, 100, 100);
  ctx.fillStyle = '#666';
  ctx.font = '10px Arial';
  ctx.fillText('Food Item', 25, 50);
  
  return canvas.toDataURL('image/jpeg', 0.8);
}

/**
 * Maps frontend menu item format to backend format
 */
function mapToBackendFormat(frontendItem) {
  return {
    menuItemId: frontendItem.id,
    foodName: frontendItem.name,
    foodDescription: frontendItem.description,
    allergens: frontendItem.allergens,
    price: parseFloat(frontendItem.price) || 0,
    isAvailable: frontendItem.available,
    category: frontendItem.category || 'Uncategorized',
    itemPictureRef: frontendItem.itemPictureRef || null
  };
}

/**
 * Maps backend menu item format to frontend format
 */
function mapToFrontendFormat(backendItem) {
  return {
    id: backendItem.menuItemId,
    name: backendItem.foodName,
    description: backendItem.foodDescription,
    allergens: backendItem.allergens,
    price: backendItem.price,
    available: backendItem.isAvailable,
    category: backendItem.category,
    itemPictureRef: backendItem.itemPictureRef || null
  };
}

/**
 * Returns a Promise resolving to an array of menu items from the backend
 */
async function getMenuItems() {
  try {
    const response = await fetch(`${BASE_URL}/menu/restaurant/${RESTAURANT_ID}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const backendItems = await response.json();
    
    // Map backend items to frontend format and return shallow clones
    return backendItems.map(item => ({ ...mapToFrontendFormat(item) }));
  } catch (error) {
    console.error('Error fetching menu items:', error);
    // Return empty array as fallback
    return [];
  }
}

/**
 * Create a menu item via API. Accepts partial data, returns the created item.
 */
async function createMenuItem(payload = {}) {
  try {
    // FIRST: Create the menu item without any image
    const backendItem = mapToBackendFormat({
      id: generateMenuItemId(),
      ...payload,
      itemPictureRef: null // Always create without image first
    });

    const response = await fetch(`${BASE_URL}/menu/restaurant/${RESTAURANT_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendItem)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const createdItem = await response.json();
    const frontendItem = { ...mapToFrontendFormat(createdItem) };
    
    // SECOND: If there's an image file, use the dedicated image endpoint
    if (payload.imageFile) {
      const itemWithImage = await setMenuItemPicture(createdItem.menuItemId, payload.imageFile);
      return itemWithImage;
    }

    return frontendItem;
  } catch (error) {
    console.error('Error creating menu item:', error);
    throw error;
  }
}

/**
 * Update an item by id via API. payload should contain fields to update.
 */
async function updateMenuItem(id, payload = {}) {
  try {
    // Get current item first to preserve existing image
    const currentResponse = await fetch(`${BASE_URL}/menu/${id}`);
    if (!currentResponse.ok) {
      throw new Error(`Failed to fetch current menu item: ${currentResponse.status}`);
    }
    const currentItem = await currentResponse.json();
    
    // Update non-image fields only
    const backendItem = mapToBackendFormat({
      id,
      ...payload,
      itemPictureRef: currentItem.itemPictureRef // Keep existing image
    });

    const response = await fetch(`${BASE_URL}/menu/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendItem)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const updatedItem = await response.json();
    let frontendItem = { ...mapToFrontendFormat(updatedItem) };
    
    // If there's a new image file, use the dedicated image endpoint
    if (payload.imageFile) {
      frontendItem = await setMenuItemPicture(id, payload.imageFile);
    }

    return frontendItem;
  } catch (error) {
    console.error('Error updating menu item:', error);
    throw error;
  }
}

/**
 * Delete an item by id via API.
 */
async function deleteMenuItem(id) {
  try {
    const response = await fetch(`${BASE_URL}/menu/${id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // If we get here, deletion was successful
    return true;
  } catch (error) {
    console.error('Error deleting menu item:', error);
    throw error;
  }
}

/**
 * Toggle menu item availability via API
 */
async function toggleMenuItemAvailability(id) {
  try {
    const response = await fetch(`${BASE_URL}/menu/${id}/availability`, {
      method: 'PATCH'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const updatedItem = await response.json();
    return { ...mapToFrontendFormat(updatedItem) };
  } catch (error) {
    console.error('Error toggling menu item availability:', error);
    throw error;
  }
}

/**
 * Set specific availability for a menu item via API
 */
async function setMenuItemAvailability(id, isAvailable) {
  try {
    const response = await fetch(`${BASE_URL}/menu/${id}/availability`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ available: isAvailable })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const updatedItem = await response.json();
    return { ...mapToFrontendFormat(updatedItem) };
  } catch (error) {
    console.error('Error setting menu item availability:', error);
    throw error;
  }
}

/**
 * Update menu item image via API with nuclear compression - EXACT COPY of restaurant approach
 */
async function updateMenuItemImage(id, file) {
  try {
    console.log('=== NUCLEAR COMPRESSION ACTIVATED ===');
    
    // Option 1: Try aggressive compression first
    let imageRef = await fileToBase64(file);
    
    console.log('Nuclear compressed base64 length:', imageRef.length);
    
    // Option 2: If still too big, use tiny placeholder
    if (imageRef.length > 50000) {
      console.warn('Base64 still too long, using placeholder');
      imageRef = createTinyPlaceholder();
      console.log('Placeholder base64 length:', imageRef.length);
    }
    
    // Option 3: If STILL having issues, use a tiny data URL
    if (imageRef.length > 50000) {
      console.error('Even placeholder too big, using minimal data URL');
      imageRef = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k=';
    }
    
    const response = await fetch(`${BASE_URL}/menu/${id}/image`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageRef })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      
      // Last resort: try without any image
      console.log('Trying without image as last resort...');
      const emptyResponse = await fetch(`${BASE_URL}/menu/${id}/image`, {
        method: 'DELETE'
      });
      
      if (!emptyResponse.ok) {
        throw new Error(`Complete failure: ${response.status} with image, ${emptyResponse.status} without image`);
      }
      
      const updatedItem = await emptyResponse.json();
      return updatedItem;
    }
    
    const updatedItem = await response.json();
    return updatedItem;
  } catch (error) {
    console.error('Catastrophic error updating menu item image:', error);
    throw error;
  }
}

/**
 * Set menu item picture with nuclear compression - EXACT COPY of restaurant pattern
 */
async function setMenuItemPicture(id, file) {
  try {
    const updatedItem = await updateMenuItemImage(id, file);
    return { 
      ...mapToFrontendFormat(updatedItem),
      imageUrl: updatedItem.itemPictureRef,
      imageFile: file 
    };
  } catch (error) {
    console.error('Error setting menu item picture:', error);
    throw error;
  }
}

/**
 * Remove menu item image - EXACT COPY of restaurant pattern  
 */
async function removeMenuItemImage(id) {
  try {
    const response = await fetch(`${BASE_URL}/menu/${id}/image`, {
      method: 'DELETE'
    });
    
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const updatedItem = await response.json();
    
    return { 
      ...mapToFrontendFormat(updatedItem),
      imageUrl: null,
      imageFile: null
    };
  } catch (error) {
    console.error('Error removing menu item image:', error);
    throw error;
  }
}

/**
 * Get menu categories for the restaurant
 */
async function getMenuCategories() {
  try {
    const response = await fetch(`${BASE_URL}/menu/restaurant/${RESTAURANT_ID}/categories`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching menu categories:', error);
    return [];
  }
}

/**
 * Generate a unique ID for new menu items (similar to your original function but adapted for backend)
 */
function generateMenuItemId() {
  return `menu-${Date.now().toString(36)}-${Math.floor(Math.random()*1e6).toString(36)}`;
}

export default {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
  setMenuItemAvailability,
  updateMenuItemImage,
  removeMenuItemImage,
  setMenuItemPicture, // NEW: Added to match restaurant interface pattern
  getMenuCategories
};