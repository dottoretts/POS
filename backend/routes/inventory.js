const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');

// Get all inventory items
router.get('/', async (req, res) => {
  try {
    const inventoryItems = await Inventory.find().sort({ createdAt: -1 });
    res.json(inventoryItems);
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new inventory item
router.post('/', async (req, res) => {
  try {
    const { name, quantity, purchaseDate, purchasePrice, expiryDate, noExpiry } = req.body;

    const inventoryItem = new Inventory({
      name,
      quantity,
      purchaseDate,
      purchasePrice,
      expiryDate: noExpiry ? null : expiryDate,
      noExpiry
    });

    await inventoryItem.save();
    res.status(201).json(inventoryItem);
  } catch (error) {
    console.error('Error adding inventory item:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update inventory item
router.put('/:id', async (req, res) => {
  try {
    const { name, quantity, purchaseDate, purchasePrice, expiryDate, noExpiry } = req.body;

    const inventoryItem = await Inventory.findByIdAndUpdate(
      req.params.id,
      { name, quantity, purchaseDate, purchasePrice, expiryDate: noExpiry ? null : expiryDate, noExpiry },
      { new: true }
    );

    if (!inventoryItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json(inventoryItem);
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;