// src/components/AccountSettings.js
import React, { useState, useEffect } from 'react';
import RestaurantSessionInterface from '../db/RestaurantSessionInterface';
import './AccountSettings.css'; // Optional CSS file

const AccountSettings = () => {
  const [settings, setSettings] = useState({
    phone: '',
    email: '',
    contactPerson: '',
    address: {
      street: '',
      city: '',
      state: '',
      zip: ''
    },
    days: [],
    imageUrl: null,
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Days of the week for operating hours
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Load settings on component mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await RestaurantSessionInterface.getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
      alert('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value
      }
    }));
  };

  const handleDayChange = (index, field, value) => {
    setSettings(prev => {
      const updatedDays = [...prev.days];
      updatedDays[index] = {
        ...updatedDays[index],
        [field]: field === 'open' ? value === 'true' : value
      };
      return {
        ...prev,
        days: updatedDays
      };
    });
  };

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setSaving(true);
        // Use null instead of objectUrl to avoid temporary URLs
        await RestaurantSessionInterface.setPicture(file, null);
        // Reload settings to get the persistent URL from database
        await loadSettings();
        alert('Profile picture saved permanently!');
      } catch (error) {
        console.error('Error uploading profile picture:', error);
        alert('Failed to upload profile picture');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleRemoveProfilePicture = async () => {
    try {
      setSaving(true);
      await RestaurantSessionInterface.removePicture();
      await loadSettings();
      alert('Profile picture removed!');
    } catch (error) {
      console.error('Error removing profile picture:', error);
      alert('Failed to remove profile picture');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await RestaurantSessionInterface.updateSettings(settings);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const newPassword = e.target.newPassword.value;
    const confirmPassword = e.target.confirmPassword.value;
    
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    
    try {
      setSaving(true);
      await RestaurantSessionInterface.updatePassword(newPassword);
      e.target.reset();
      alert('Password updated successfully!');
    } catch (error) {
      console.error('Error updating password:', error);
      alert('Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="account-settings loading">Loading settings...</div>;
  }

  return (
    <div className="account-settings">
      <h1>Account Settings</h1>

      {/* Profile Picture Section */}
      <div className="settings-section">
        <h2>Profile Picture</h2>
        <div className="profile-picture-container">
          {settings.imageUrl ? (
            <img 
              src={settings.imageUrl} 
              alt="Profile"
              className="profile-picture"
              onError={(e) => {
                // Fallback if image fails to load
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="no-profile-picture">No Profile Picture</div>
          )}
          <div className="profile-picture-actions">
            <input
              type="file"
              accept="image/*"
              onChange={handleProfilePictureChange}
              disabled={saving}
            />
            {settings.imageUrl && (
              <button 
                onClick={handleRemoveProfilePicture}
                disabled={saving}
                className="remove-btn"
              >
                Remove Picture
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="settings-section">
        <h2>Contact Information</h2>
        <form onSubmit={handleSaveSettings}>
          <div className="form-group">
            <label>Phone:</label>
            <input
              type="tel"
              name="phone"
              value={settings.phone}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              name="email"
              value={settings.email}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Contact Person:</label>
            <input
              type="text"
              name="contactPerson"
              value={settings.contactPerson}
              onChange={handleInputChange}
              required
            />
          </div>
        </form>
      </div>

      {/* Address */}
      <div className="settings-section">
        <h2>Address</h2>
        <form onSubmit={handleSaveSettings}>
          <div className="form-group">
            <label>Street:</label>
            <input
              type="text"
              name="street"
              value={settings.address.street}
              onChange={handleAddressChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>City:</label>
            <input
              type="text"
              name="city"
              value={settings.address.city}
              onChange={handleAddressChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>State:</label>
            <input
              type="text"
              name="state"
              value={settings.address.state}
              onChange={handleAddressChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>ZIP Code:</label>
            <input
              type="text"
              name="zip"
              value={settings.address.zip}
              onChange={handleAddressChange}
              required
            />
          </div>
        </form>
      </div>

      {/* Operating Hours */}
      <div className="settings-section">
        <h2>Operating Hours</h2>
        <div className="operating-hours">
          {settings.days.map((day, index) => (
            <div key={day.id} className="day-schedule">
              <div className="day-header">
                <label>
                  <input
                    type="checkbox"
                    checked={day.open}
                    onChange={(e) => handleDayChange(index, 'open', e.target.checked)}
                  />
                  {day.name}
                </label>
              </div>
              
              {day.open && (
                <div className="time-inputs">
                  <label>
                    Opens:
                    <input
                      type="time"
                      value={day.start}
                      onChange={(e) => handleDayChange(index, 'start', e.target.value)}
                    />
                  </label>
                  <label>
                    Closes:
                    <input
                      type="time"
                      value={day.end}
                      onChange={(e) => handleDayChange(index, 'end', e.target.value)}
                    />
                  </label>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Password Change */}
      <div className="settings-section">
        <h2>Change Password</h2>
        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label>New Password:</label>
            <input
              type="password"
              name="newPassword"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Confirm Password:</label>
            <input
              type="password"
              name="confirmPassword"
              required
            />
          </div>
          
          <button type="submit" disabled={saving}>
            {saving ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </div>

      {/* Save All Settings Button */}
      <div className="settings-actions">
        <button 
          onClick={handleSaveSettings} 
          disabled={saving}
          className="save-all-btn"
        >
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </div>
    </div>
  );
};

export default AccountSettings;