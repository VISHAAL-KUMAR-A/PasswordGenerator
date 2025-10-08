const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const VaultItem = require('../models/VaultItem');
const { protect } = require('../middleware/auth');

// All vault routes require authentication
router.use(protect);

// @route   GET /api/vault
// @desc    Get all vault items for logged in user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const vaultItems = await VaultItem.find({ user: req.user._id }).sort({ updatedAt: -1 });
    
    res.status(200).json({
      success: true,
      count: vaultItems.length,
      data: vaultItems
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/vault
// @desc    Create a new vault item
// @access  Private
router.post(
  '/',
  [
    body('encryptedData').notEmpty().withMessage('Encrypted data is required'),
    body('iv').notEmpty().withMessage('IV is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const vaultItem = await VaultItem.create({
        user: req.user._id,
        encryptedData: req.body.encryptedData,
        iv: req.body.iv
      });

      res.status(201).json({
        success: true,
        data: vaultItem
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// @route   PUT /api/vault/:id
// @desc    Update a vault item
// @access  Private
router.put(
  '/:id',
  [
    body('encryptedData').notEmpty().withMessage('Encrypted data is required'),
    body('iv').notEmpty().withMessage('IV is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      let vaultItem = await VaultItem.findById(req.params.id);

      if (!vaultItem) {
        return res.status(404).json({ success: false, message: 'Vault item not found' });
      }

      // Check if item belongs to user
      if (vaultItem.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }

      vaultItem = await VaultItem.findByIdAndUpdate(
        req.params.id,
        {
          encryptedData: req.body.encryptedData,
          iv: req.body.iv,
          updatedAt: Date.now()
        },
        { new: true, runValidators: true }
      );

      res.status(200).json({
        success: true,
        data: vaultItem
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// @route   DELETE /api/vault/:id
// @desc    Delete a vault item
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const vaultItem = await VaultItem.findById(req.params.id);

    if (!vaultItem) {
      return res.status(404).json({ success: false, message: 'Vault item not found' });
    }

    // Check if item belongs to user
    if (vaultItem.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await vaultItem.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

