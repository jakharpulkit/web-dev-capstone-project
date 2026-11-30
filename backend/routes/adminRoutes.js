import {Router} from 'express';import {listUsers} from '../controllers/adminController.js';import {protect,allowRoles} from '../middleware/auth.js';
const r=Router();r.get('/users',protect,allowRoles('admin'),listUsers);export default r;
