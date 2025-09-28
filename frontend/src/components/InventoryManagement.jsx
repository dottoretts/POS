import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const InventoryManagement = () => {
  const [inventoryItems, setInventoryItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    purchaseDate: '',
    purchasePrice: '',
    expiryDate: '',
    noExpiry: false
  });

  const location = useLocation();

  useEffect(() => {
    fetchInventoryItems();
  }, []);

  const fetchInventoryItems = async () => {
    try {
      const response = await axios.get('/api/inventory');
      setInventoryItems(response.data);
    } catch (error) {
      console.error('Error fetching inventory items:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await axios.put(`/api/inventory/${editingItem._id}`, formData);
      } else {
        await axios.post('/api/inventory', formData);
      }
      
      setFormData({ 
        name: '', 
        quantity: '', 
        purchaseDate: '', 
        purchasePrice: '', 
        expiryDate: '', 
        noExpiry: false 
      });
      setShowForm(false);
      setEditingItem(null);
      fetchInventoryItems();
    } catch (error) {
      console.error('Error saving inventory item:', error);
      alert('Error saving inventory item. Please try again.');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      quantity: item.quantity,
      purchaseDate: item.purchaseDate.split('T')[0],
      purchasePrice: item.purchasePrice,
      expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : '',
      noExpiry: item.noExpiry
    });
    setShowForm(true);
  };

  const cancelEdit = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({ 
      name: '', 
      quantity: '', 
      purchaseDate: '', 
      purchasePrice: '', 
      expiryDate: '', 
      noExpiry: false 
    });
  };

  const isExpired = (expiryDate) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  return (
    <div className="dashboard">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Dottore's POS</h2>
        </div>
        <ul className="sidebar-menu">
          <li>
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/menu" className={location.pathname === '/menu' ? 'active' : ''}>
              Add Menu
            </Link>
          </li>
          <li>
            <Link to="/sales" className={location.pathname === '/sales' ? 'active' : ''}>
              View Sales
            </Link>
          </li>
          <li>
            <Link to="/employees" className={location.pathname === '/employees' ? 'active' : ''}>
              Employees
            </Link>
          </li>
          <li>
            <Link to="/inventory" className={location.pathname === '/inventory' ? 'active' : ''}>
              Inventory
            </Link>
          </li>
          <li>
            <a href="#" onClick={() => {
              localStorage.removeItem('isAuthenticated');
              window.location.href = '/login';
            }}>
              Logout
            </a>
          </li>
        </ul>
      </div>

      <div className="main-content">
        <div className="header">
          <h1>Inventory Management</h1>
          <p>Manage stored items and ingredients</p>
        </div>

        <div className="content">
          <button 
            className="btn btn-primary mb-3"
            onClick={() => setShowForm(true)}
          >
            Add New Inventory Item
          </button>

          {showForm && (
            <div className="card">
              <h3>{editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Name:</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Quantity:</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Purchase Date:</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Purchase Price (Rs.):</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({...formData, purchasePrice: e.target.value})}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.noExpiry}
                      onChange={(e) => setFormData({...formData, noExpiry: e.target.checked})}
                    />
                    No Expiry Date
                  </label>
                </div>
                {!formData.noExpiry && (
                  <div className="form-group">
                    <label>Expiry Date:</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                    />
                  </div>
                )}
                <div className="form-actions">
                  <button type="submit" className="btn btn-success">
                    {editingItem ? 'Update' : 'Add'} Item
                  </button>
                  <button type="button" className="btn btn-danger" onClick={cancelEdit}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="card">
            <h3>Inventory Items</h3>
            {inventoryItems.length === 0 ? (
              <p>No inventory items found.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Quantity</th>
                    <th>Purchase Date</th>
                    <th>Purchase Price</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryItems.map(item => (
                    <tr key={item._id} className={isExpired(item.expiryDate) ? 'expired' : ''}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>{new Date(item.purchaseDate).toLocaleDateString()}</td>
                      <td>Rs. {item.purchasePrice}</td>
                      <td>
                        {item.noExpiry ? 'No Expiry' : 
                         item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td>
                        {item.noExpiry ? (
                          <span className="status safe">No Expiry</span>
                        ) : isExpired(item.expiryDate) ? (
                          <span className="status expired">Expired</span>
                        ) : (
                          <span className="status safe">Good</span>
                        )}
                      </td>
                      <td>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryManagement;