import express from 'express';
import { getAllProducts, getProductById, addProduct, updateProduct, deleteProduct } from '../controllers/productsControllers.js';

const productsRoutes = express.Router();

productsRoutes.get('/', getAllProducts);
productsRoutes.get('/:id', getProductById);
productsRoutes.post('/', addProduct);
productsRoutes.put('/:id', updateProduct);
productsRoutes.delete('/:id', deleteProduct);

export default productsRoutes;
