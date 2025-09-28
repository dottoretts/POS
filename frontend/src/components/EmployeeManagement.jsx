import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    cnic: '',
    phoneNumber: '',
    joiningDate: '',
    status: 'working'
  });

  const location = useLocation();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEmployee) {
        await axios.put(`/api/employees/${editingEmployee._id}`, formData);
      } else {
        await axios.post('/api/employees', formData);
      }
      
      setFormData({ name: '', cnic: '', phoneNumber: '', joiningDate: '', status: 'working' });
      setShowForm(false);
      setEditingEmployee(null);
      fetchEmployees();
    } catch (error) {
      console.error('Error saving employee:', error);
      alert('Error saving employee. Please try again.');
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      cnic: employee.cnic,
      phoneNumber: employee.phoneNumber,
      joiningDate: employee.joiningDate.split('T')[0],
      status: employee.status
    });
    setShowForm(true);
  };

  const cancelEdit = () => {
    setShowForm(false);
    setEditingEmployee(null);
    setFormData({ name: '', cnic: '', phoneNumber: '', joiningDate: '', status: 'working' });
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
          <h1>Employee Management</h1>
          <p>Manage restaurant employees</p>
        </div>

        <div className="content">
          <button 
            className="btn btn-primary mb-3"
            onClick={() => setShowForm(true)}
          >
            Add New Employee
          </button>

          {showForm && (
            <div className="card">
              <h3>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h3>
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
                  <label>CNIC:</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.cnic}
                    onChange={(e) => setFormData({...formData, cnic: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number:</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Joining Date:</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.joiningDate}
                    onChange={(e) => setFormData({...formData, joiningDate: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Status:</label>
                  <select
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="working">Working</option>
                    <option value="not_working">Not Working</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-success">
                    {editingEmployee ? 'Update' : 'Add'} Employee
                  </button>
                  <button type="button" className="btn btn-danger" onClick={cancelEdit}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="card">
            <h3>Employees List</h3>
            {employees.length === 0 ? (
              <p>No employees found.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>CNIC</th>
                    <th>Phone</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(employee => (
                    <tr key={employee._id}>
                      <td>{employee.name}</td>
                      <td>{employee.cnic}</td>
                      <td>{employee.phoneNumber}</td>
                      <td>{new Date(employee.joiningDate).toLocaleDateString()}</td>
                      <td>
                        <span className={`status ${employee.status}`}>
                          {employee.status === 'working' ? 'Working' : 'Not Working'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => handleEdit(employee)}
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

export default EmployeeManagement;