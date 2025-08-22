import express from 'express';
import { getAllProducts, getProductById, addProduct, updateProduct, deleteProduct ,getAllProductsByCategory,getAllCategories } from '../controllers/productsControllers.js';

const productsRoutes = express.Router();
productsRoutes.get('/categories', getAllCategories);
productsRoutes.get('/category/:categorie', getAllProductsByCategory);
productsRoutes.get('/', getAllProducts);
productsRoutes.get('/:id', getProductById);



productsRoutes.post('/', addProduct);
productsRoutes.put('/:id', updateProduct);
productsRoutes.delete('/:id', deleteProduct);

export default productsRoutes;
