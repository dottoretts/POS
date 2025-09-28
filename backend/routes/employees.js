const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');

// Get all employees
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new employee
router.post('/', async (req, res) => {
  try {
    const { name, cnic, phoneNumber, joiningDate, status } = req.body;

    const employee = new Employee({
      name,
      cnic,
      phoneNumber,
      joiningDate,
      status
    });

    await employee.save();
    res.status(201).json(employee);
  } catch (error) {
    console.error('Error adding employee:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update employee
router.put('/:id', async (req, res) => {
  try {
    const { name, cnic, phoneNumber, joiningDate, status } = req.body;

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, cnic, phoneNumber, joiningDate, status },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;