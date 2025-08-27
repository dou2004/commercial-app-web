import express from 'express';
import { getAllProducts, getProductById, addProduct, updateProduct, deleteProduct ,getAllProductsByCategory,getAllCategories } from '../controllers/productsControllers.js';
import authMiddleware, { authorizeRoles } from '../middleware/auth.js';
const productsRoutes = express.Router();
productsRoutes.get('/categories', getAllCategories);
productsRoutes.get('/category/:categorie', getAllProductsByCategory);
productsRoutes.get('/', getAllProducts);
productsRoutes.get('/:id', getProductById);



productsRoutes.post('/',authMiddleware,authorizeRoles("admin"), addProduct);
productsRoutes.put('/:id',authMiddleware,authorizeRoles("admin"), updateProduct);
productsRoutes.delete('/:id',authMiddleware,authorizeRoles("admin"), deleteProduct);

export default productsRoutes;
