import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const MenuManagement = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    preparationTime: ''
  });

  const location = useLocation();

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get('/api/menu');
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await axios.put(`/api/menu/${editingItem._id}`, formData);
      } else {
        await axios.post('/api/menu', formData);
      }
      
      setFormData({ name: '', price: '', description: '', preparationTime: '' });
      setShowForm(false);
      setEditingItem(null);
      fetchMenuItems();
    } catch (error) {
      console.error('Error saving menu item:', error);
      alert('Error saving menu item. Please try again.');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      price: item.price,
      description: item.description,
      preparationTime: item.preparationTime
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        await axios.delete(`/api/menu/${id}`);
        fetchMenuItems();
      } catch (error) {
        console.error('Error deleting menu item:', error);
        alert('Error deleting menu item. Please try again.');
      }
    }
  };

  const cancelEdit = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({ name: '', price: '', description: '', preparationTime: '' });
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
          <h1>Menu Management</h1>
          <p>Add and manage menu items</p>
        </div>

        <div className="content">
          <button 
            className="btn btn-primary mb-3"
            onClick={() => setShowForm(true)}
          >
            Add New Menu Item
          </button>

          {showForm && (
            <div className="card">
              <h3>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h3>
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
                  <label>Price (Rs.):</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description:</label>
                  <textarea
                    className="form-control"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label>Preparation Time (minutes):</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.preparationTime}
                    onChange={(e) => setFormData({...formData, preparationTime: e.target.value})}
                    min="0"
                    required
                  />
                </div>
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
            <h3>Menu Items</h3>
            {menuItems.length === 0 ? (
              <p>No menu items found.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Description</th>
                    <th>Prep Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map(item => (
                    <tr key={item._id}>
                      <td>{item.name}</td>
                      <td>Rs. {item.price}</td>
                      <td>{item.description}</td>
                      <td>{item.preparationTime} mins</td>
                      <td>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(item._id)}
                          style={{marginLeft: '10px'}}
                        >
                          Delete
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

export default MenuManagement;