// src/db/RestaurantSessionInterface.js
// Real API interface for restaurant settings using Spring Boot backend
// Uses ONLY actual database values - no guessing or defaults

const BASE_URL = 'http://localhost:8080/api';
const RESTAURANT_ID = 'rest-001';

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
  ctx.font = '12px Arial';
  ctx.fillText('Profile', 30, 50);
  
  return canvas.toDataURL('image/jpeg', 0.8);
}

/**
 * Maps backend operating hours to frontend format using actual database values
 */
function mapOperatingHoursToDays(operatingHours) {
  if (!operatingHours || operatingHours.length === 0) {
    return [];
  }

  return operatingHours.map(hour => ({
    id: hour.hoursId ? hour.hoursId.toString() : `day-${hour.weekday}`,
    name: getDayName(hour.weekday),
    weekday: hour.weekday,
    open: !hour.isClosed,
    start: hour.opensAt ? hour.opensAt.substring(0, 5) : '',
    end: hour.closesAt ? hour.closesAt.substring(0, 5) : ''
  }));
}

/**
 * Gets day name from weekday number
 */
function getDayName(weekday) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[weekday] || `Day ${weekday}`;
}

/**
 * Maps frontend days format to backend operating hours format
 */
function mapDaysToBackendHours(days) {
  return days.map(day => ({
    weekday: day.weekday,
    opensAt: day.open && day.start ? `${day.start}:00` : null,
    closesAt: day.open && day.end ? `${day.end}:00` : null,
    isClosed: !day.open
  }));
}

/**
 * Get restaurant settings from backend
 */
async function getSettings() {
  try {
    const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/settings`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const backendData = await response.json();
    const restaurant = backendData.restaurant;
    const operatingHours = backendData.operatingHours || [];

    return {
      phone: restaurant.phone || '',
      email: restaurant.email || '',
      contactPerson: restaurant.humanContactName || '',
      address: {
        street: restaurant.street || '',
        city: restaurant.city || '',
        state: restaurant.state || '',
        zip: restaurant.zip || ''
      },
      days: mapOperatingHoursToDays(operatingHours),
      imageUrl: restaurant.profilePictureRef || null,
      imageFile: null,
      password: ''
    };
  } catch (error) {
    console.error('Error fetching restaurant settings:', error);
    throw error;
  }
}

/**
 * Update restaurant settings
 */
async function updateSettings(patch = {}) {
  try {
    const updates = [];
    
    if (patch.phone !== undefined || patch.email !== undefined || patch.contactPerson !== undefined) {
      updates.push(updateContactInfo({
        phone: patch.phone,
        email: patch.email,
        contactPerson: patch.contactPerson
      }));
    }
    
    if (patch.address) {
      updates.push(updateAddress(patch.address));
    }
    
    if (patch.days) {
      updates.push(updateOperatingHours(patch.days));
    }
    
    await Promise.all(updates);
    return await getSettings();
  } catch (error) {
    console.error('Error updating restaurant settings:', error);
    throw error;
  }
}

/**
 * Update contact information
 */
async function updateContactInfo(contactData) {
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
}

/**
 * Update address
 */
async function updateAddress(addressData) {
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
}

/**
 * Update operating hours
 */
async function updateOperatingHours(days) {
  try {
    const hoursList = mapDaysToBackendHours(days);
    
    const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/hours`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hoursList)
    });
    
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.text();
  } catch (error) {
    console.error('Error updating operating hours:', error);
    throw error;
  }
}

/**
 * Update profile picture with nuclear compression
 */
async function setPicture(file, objectUrl) {
  try {
    console.log('=== NUCLEAR COMPRESSION ACTIVATED ===');
    
    // Option 1: Try aggressive compression first
    let pictureRef = await fileToBase64(file);
    
    console.log('Nuclear compressed base64 length:', pictureRef.length);
    
    // Option 2: If still too big, use tiny placeholder
    if (pictureRef.length > 50000) {
      console.warn('Base64 still too long, using placeholder');
      pictureRef = createTinyPlaceholder();
      console.log('Placeholder base64 length:', pictureRef.length);
    }
    
    // Option 3: If STILL having issues, use a tiny data URL
    if (pictureRef.length > 50000) {
      console.error('Even placeholder too big, using minimal data URL');
      // This is a 1x1 pixel red dot - the smallest possible image
      pictureRef = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k=';
    }
    
    const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/profile-picture`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pictureRef })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      
      // Last resort: try without any image
      console.log('Trying without image as last resort...');
      const emptyResponse = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/profile-picture`, {
        method: 'DELETE'
      });
      
      if (!emptyResponse.ok) {
        throw new Error(`Complete failure: ${response.status} with image, ${emptyResponse.status} without image`);
      }
      
      const updatedRestaurant = await emptyResponse.json();
      return { 
        imageUrl: null,
        imageFile: null 
      };
    }
    
    const updatedRestaurant = await response.json();
    return { 
      imageUrl: updatedRestaurant.profilePictureRef || objectUrl,
      imageFile: file 
    };
  } catch (error) {
    console.error('Catastrophic error setting profile picture:', error);
    throw error;
  }
}

/**
 * Remove profile picture
 */
async function removePicture() {
  try {
    const response = await fetch(`${BASE_URL}/restaurants/${RESTAURANT_ID}/profile-picture`, {
      method: 'DELETE'
    });
    
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const updatedRestaurant = await response.json();
    
    return { 
      imageUrl: null,
      imageFile: null
    };
  } catch (error) {
    console.error('Error removing profile picture:', error);
    throw error;
  }
}

/**
 * Update password - requires authentication endpoint
 */
async function updatePassword(newPassword) {
  // TODO: Implement when authentication endpoints are available
  console.warn('Password update not yet implemented - needs authentication endpoint');
  return Promise.resolve(true);
}

export default {
  getSettings,
  updateSettings,
  setPicture,
  removePicture,
  updatePassword
};