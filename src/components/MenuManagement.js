// src/components/MenuManagement.js
import React, { useState, useEffect } from 'react';
import MenuSessionInterface from '../db/MenuSessionInterface';
import './MenuManagement.css'; // Optional CSS file

const MenuManagement = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    allergens: '',
    available: true,
    imageFile: null
  });
  const [loading, setLoading] = useState(false);

  // Load menu items on component mount
  useEffect(() => {
    loadMenuItems();
  }, []);

  const loadMenuItems = async () => {
    try {
      setLoading(true);
      const items = await MenuSessionInterface.getMenuItems();
      setMenuItems(items);
    } catch (error) {
      console.error('Error loading menu items:', error);
      alert('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        imageFile: file
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        // Update existing item
        await MenuSessionInterface.updateMenuItem(editingItem.id, formData);
        setEditingItem(null);
      } else {
        // Create new item
        await MenuSessionInterface.createMenuItem(formData);
      }
      
      // Reset form and reload items
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        allergens: '',
        available: true,
        imageFile: null
      });
      await loadMenuItems();
      alert(editingItem ? 'Menu item updated!' : 'Menu item created!');
    } catch (error) {
      console.error('Error saving menu item:', error);
      alert('Failed to save menu item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      allergens: item.allergens || '',
      available: item.available,
      imageFile: null
    });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      allergens: '',
      available: true,
      imageFile: null
    });
  };

  const handleDelete = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        await MenuSessionInterface.deleteMenuItem(itemId);
        await loadMenuItems();
        alert('Menu item deleted!');
      } catch (error) {
        console.error('Error deleting menu item:', error);
        alert('Failed to delete menu item');
      }
    }
  };

  const handleToggleAvailability = async (itemId, currentAvailability) => {
    try {
      await MenuSessionInterface.toggleMenuItemAvailability(itemId);
      await loadMenuItems();
      alert(`Item ${currentAvailability ? 'unavailable' : 'available'}!`);
    } catch (error) {
      console.error('Error toggling availability:', error);
      alert('Failed to update availability');
    }
  };

  const handleImageUpload = async (itemId, file) => {
    if (!file) return;
    
    try {
      await MenuSessionInterface.updateMenuItemImage(itemId, file);
      await loadMenuItems();
      alert('Image updated and saved permanently!');
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image');
    }
  };

  return (
    <div className="menu-management">
      <h1>Menu Management</h1>
      
      {/* Add/Edit Form */}
      <div className="menu-form">
        <h2>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Description:</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Price:</label>
            <input
              type="number"
              step="0.01"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Category:</label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Allergens:</label>
            <input
              type="text"
              name="allergens"
              value={formData.allergens}
              onChange={handleInputChange}
              placeholder="e.g., nuts, dairy, gluten"
            />
          </div>
          
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="available"
                checked={formData.available}
                onChange={handleInputChange}
              />
              Available
            </label>
          </div>
          
          <div className="form-group">
            <label>Image:</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
          </div>
          
          <div className="form-actions">
            <button type="submit">
              {editingItem ? 'Update Item' : 'Add Item'}
            </button>
            {editingItem && (
              <button type="button" onClick={handleCancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Menu Items List */}
      <div className="menu-items-list">
        <h2>Menu Items</h2>
        {loading ? (
          <p>Loading menu items...</p>
        ) : (
          <div className="items-grid">
            {menuItems.map(item => (
              <div key={item.id} className={`menu-item-card ${!item.available ? 'unavailable' : ''}`}>
                <div className="item-image">
                  {item.itemPictureRef ? (
                    <img 
                      src={item.itemPictureRef} 
                      alt={item.name}
                      onError={(e) => {
                        // Fallback if image fails to load
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(item.id, e.target.files[0])}
                    className="image-upload"
                  />
                </div>
                
                <div className="item-details">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <p className="price">${parseFloat(item.price).toFixed(2)}</p>
                  <p className="category">{item.category}</p>
                  {item.allergens && (
                    <p className="allergens">Allergens: {item.allergens}</p>
                  )}
                  <p className={`availability ${item.available ? 'available' : 'unavailable'}`}>
                    {item.available ? 'Available' : 'Unavailable'}
                  </p>
                </div>
                
                <div className="item-actions">
                  <button 
                    onClick={() => handleEdit(item)}
                    className="edit-btn"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleToggleAvailability(item.id, item.available)}
                    className={`availability-btn ${item.available ? 'make-unavailable' : 'make-available'}`}
                  >
                    {item.available ? 'Make Unavailable' : 'Make Available'}
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {menuItems.length === 0 && !loading && (
          <p>No menu items found. Add your first item above!</p>
        )}
      </div>
    </div>
  );
};

export default MenuManagement;