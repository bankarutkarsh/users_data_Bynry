const express = require('express');
const userController = require('../Controllers/user');
const { requireAuth, requireRole } = require('../middleware/auth');

const route = express.Router();

// Any signed-in user can read.
route.get('/users', requireAuth, userController.getUsers);

// Only Admins can change data.
route.post('/newUser', requireAuth, requireRole('Admin'), userController.postUser);
route.patch('/users/:askedId', requireAuth, requireRole('Admin'), userController.getUserById);
route.delete('/delete/:askedId', requireAuth, requireRole('Admin'), userController.deleteUser);

module.exports = route;