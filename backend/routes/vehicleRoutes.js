import {Router} from 'express';import * as c from '../controllers/vehicleController.js';import {protect,allowRoles} from '../middleware/auth.js';
const r=Router();r.use(protect,allowRoles('owner','admin'));r.get('/',c.listVehicles);r.post('/',c.createVehicle);r.get('/:id',c.getVehicle);r.patch('/:id',c.updateVehicle);r.delete('/:id',c.deleteVehicle);export default r;
