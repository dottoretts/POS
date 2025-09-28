import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const Sales = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [dateFilter, setDateFilter] = useState('');

  const location = useLocation();

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, dateFilter]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const filterOrders = () => {
    let filtered = orders;
    
    if (dateFilter) {
      const filterDate = new Date(dateFilter);
      filtered = filtered.filter(order => {
        const orderDate = new Date(order.orderDate);
        return orderDate.toDateString() === filterDate.toDateString();
      });
    }
    
    setFilteredOrders(filtered);
  };

  const getTotalSales = () => {
    return filteredOrders.reduce((sum, order) => sum + order.total, 0);
  };

  const printOrder = (order) => {
    const receiptWindow = window.open('', '_blank');
    receiptWindow.document.write(`
      <html>
        <head>
          <title>Order Receipt - ${order.orderNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .order-info { margin-bottom: 20px; }
            .items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .items th, .items td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .totals { text-align: right; margin-top: 20px; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Dottore's Restaurant</h2>
            <h3>Order Receipt</h3>
          </div>
          <div class="order-info">
            <p><strong>Order Number:</strong> ${order.orderNumber}</p>
            <p><strong>Customer:</strong> ${order.customerName}</p>
            <p><strong>Phone:</strong> ${order.customerPhone}</p>
            <p><strong>Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
          </div>
          <table class="items">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.menuItem.name}</td>
                  <td>${item.quantity}</td>
                  <td>Rs. ${item.price}</td>
                  <td>Rs. ${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="totals">
            <p><strong>Subtotal:</strong> Rs. ${order.subtotal.toFixed(2)}</p>
            <p><strong>Discount:</strong> Rs. ${order.discount.toFixed(2)}</p>
            <p><strong>Tax:</strong> Rs. ${order.tax.toFixed(2)}</p>
            <p><strong>Total:</strong> Rs. ${order.total.toFixed(2)}</p>
          </div>
          <div class="footer">
            <p>Thank you for your order!</p>
            <p>Dottore's Restaurant</p>
          </div>
        </body>
      </html>
    `);
    receiptWindow.document.close();
    receiptWindow.print();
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
          <h1>Sales Report</h1>
          <p>View all orders and sales data</p>
        </div>

        <div className="content">
          <div className="card">
            <div className="filters">
              <div className="form-group">
                <label>Filter by Date:</label>
                <input
                  type="date"
                  className="form-control"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                />
              </div>
            </div>
            
            <div className="sales-summary">
              <h3>Total Sales: Rs. {getTotalSales().toFixed(2)}</h3>
              <p>Number of Orders: {filteredOrders.length}</p>
            </div>
          </div>

          <div className="card">
            <h3>Order History</h3>
            {filteredOrders.length === 0 ? (
              <p>No orders found.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => (
                    <tr key={order._id}>
                      <td>{order.orderNumber}</td>
                      <td>{order.customerName}</td>
                      <td>{order.customerPhone}</td>
                      <td>{new Date(order.orderDate).toLocaleString()}</td>
                      <td>{order.items.length} items</td>
                      <td>Rs. {order.total.toFixed(2)}</td>
                      <td>
                        <span className={`status ${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => printOrder(order)}
                        >
                          Print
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

export default Sales;