import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ setIsAuthenticated }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(14);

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

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.menuItem._id === item._id);
    
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.menuItem._id === item._id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { menuItem: item, quantity: 1, price: item.price }]);
    }
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.menuItem._id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }
    
    setCart(cart.map(item =>
      item.menuItem._id === itemId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const getTaxAmount = () => {
    return (getSubtotal() - discount) * (tax / 100);
  };

  const getTotal = () => {
    return getSubtotal() - discount + getTaxAmount();
  };

  const handleCheckout = async () => {
    try {
      const orderData = {
        customerName: customerDetails.name,
        customerPhone: customerDetails.phone,
        customerAddress: customerDetails.address,
        items: cart.map(item => ({
          menuItem: item.menuItem._id,
          quantity: item.quantity,
          price: item.price
        })),
        discount: discount,
        tax: tax
      };

      const response = await axios.post('/api/orders', orderData);
      
      // Print receipt
      printReceipt(response.data);
      
      // Reset cart and customer details
      setCart([]);
      setCustomerDetails({ name: '', phone: '', address: '' });
      setDiscount(0);
      setShowCheckout(false);
      
      alert('Order placed successfully!');
      
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Error placing order. Please try again.');
    }
  };

  const printReceipt = (order) => {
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
            <p><strong>Tax (${tax}%):</strong> Rs. ${order.tax.toFixed(2)}</p>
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

  const filteredMenuItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    setIsAuthenticated(false);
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
            <a href="#" onClick={handleLogout}>
              Logout
            </a>
          </li>
        </ul>
      </div>

      <div className="main-content">
        <div className="header">
          <h1>Welcome to Dottore's POS System</h1>
          <p>Manage your restaurant orders efficiently</p>
        </div>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="dashboard-content">
          <div className="menu-section">
            <h2>Menu Items</h2>
            <div className="grid">
              {filteredMenuItems.map(item => (
                <div key={item._id} className="menu-item" onClick={() => addToCart(item)}>
                  <h3>{item.name}</h3>
                  <div className="price">Rs. {item.price}</div>
                  <p className="description">{item.description}</p>
                  <div className="prep-time">Prep time: {item.preparationTime} mins</div>
                </div>
              ))}
            </div>
          </div>

          <div className="cart-section">
            <div className="cart">
              <h2>Cart ({cart.length} items)</h2>
              {cart.length === 0 ? (
                <p>Your cart is empty</p>
              ) : (
                <>
                  {cart.map(item => (
                    <div key={item.menuItem._id} className="cart-item">
                      <div className="item-info">
                        <strong>{item.menuItem.name}</strong>
                        <div>Rs. {item.price} x {item.quantity}</div>
                      </div>
                      <div className="item-actions">
                        <button onClick={() => updateQuantity(item.menuItem._id, item.quantity - 1)}>
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.menuItem._id, item.quantity + 1)}>
                          +
                        </button>
                        <button 
                          onClick={() => removeFromCart(item.menuItem._id)}
                          className="remove-btn"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  <div className="cart-totals">
                    <div className="total-line">
                      <span>Subtotal:</span>
                      <span>Rs. {getSubtotal().toFixed(2)}</span>
                    </div>
                    <div className="total-line">
                      <span>Discount:</span>
                      <span>- Rs. {discount.toFixed(2)}</span>
                    </div>
                    <div className="total-line">
                      <span>Tax ({tax}%):</span>
                      <span>Rs. {getTaxAmount().toFixed(2)}</span>
                    </div>
                    <div className="total-line grand-total">
                      <span>Total:</span>
                      <span>Rs. {getTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary checkout-btn"
                    onClick={() => setShowCheckout(true)}
                  >
                    Place Order
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {showCheckout && (
          <div className="modal-overlay">
            <div className="modal">
              <h2>Customer Details</h2>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  value={customerDetails.name}
                  onChange={(e) => setCustomerDetails({...customerDetails, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone:</label>
                <input
                  type="tel"
                  value={customerDetails.phone}
                  onChange={(e) => setCustomerDetails({...customerDetails, phone: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Address:</label>
                <textarea
                  value={customerDetails.address}
                  onChange={(e) => setCustomerDetails({...customerDetails, address: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Discount (Rs.):</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  min="0"
                  max={getSubtotal()}
                />
              </div>
              <div className="modal-actions">
                <button 
                  className="btn btn-danger"
                  onClick={() => setShowCheckout(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-success"
                  onClick={handleCheckout}
                  disabled={!customerDetails.name || !customerDetails.phone || !customerDetails.address}
                >
                  Confirm Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;