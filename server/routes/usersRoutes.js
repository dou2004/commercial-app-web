// routes/usersRoutes.js
import express from 'express';
import {
  getAllUsers,
  getUserById,
  addUser,
  updateUser,
  deleteUser
} from '../controllers/usersControllers.js';

const usersRoutes = express.Router();

usersRoutes.get('/', getAllUsers);
usersRoutes.get('/:id', getUserById);
usersRoutes.post('/', addUser);
usersRoutes.put('/:id', updateUser);
usersRoutes.delete('/:id', deleteUser);

export default usersRoutes;
