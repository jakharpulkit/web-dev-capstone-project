import Service from '../models/Service.js';
export async function listServices(req,res,next){try{res.json(await Service.find({active:true}).sort({name:1}));}catch(e){next(e);}}
export async function createService(req,res,next){try{res.status(201).json(await Service.create(req.body));}catch(e){next(e);}}
export async function updateService(req,res,next){try{const s=await Service.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!s)return res.status(404).json({message:'Service not found'});res.json(s);}catch(e){next(e);}}
export async function deleteService(req,res,next){try{const s=await Service.findByIdAndUpdate(req.params.id,{active:false},{new:true});if(!s)return res.status(404).json({message:'Service not found'});res.json({message:'Service deactivated'});}catch(e){next(e);}}
