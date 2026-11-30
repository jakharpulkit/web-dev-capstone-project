import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import Service from '../models/Service.js';

export async function listBookings(req,res,next){
  try {
    const q = req.user.role==='owner' ? {owner:req.user._id} : {};
    const rows=await Booking.find(q).populate('owner','name email').populate('vehicle').populate('service').sort({slotAt:-1});
    res.json(rows);
  } catch(e){next(e);}
}
export async function createBooking(req,res,next){
  try {
    const {vehicle:vehicleId,service:serviceId,slotAt,notes}=req.body;
    const vehicle=await Vehicle.findById(vehicleId);
    if(!vehicle || !vehicle.owner.equals(req.user._id)) return res.status(400).json({message:'Select a vehicle registered to your account'});
    const service=await Service.findOne({_id:serviceId,active:true});
    if(!service) return res.status(400).json({message:'Selected service is unavailable'});
    const date=new Date(slotAt);
    if(Number.isNaN(date.getTime()) || date <= new Date()) return res.status(400).json({message:'Choose a future booking slot'});
    const booking=await Booking.create({owner:req.user._id,vehicle:vehicleId,service:serviceId,slotAt:date,notes,priceAtBooking:service.price,statusHistory:[{status:'received',changedBy:req.user._id}]});
    res.status(201).json(await booking.populate(['vehicle','service']));
  } catch(e){next(e);}
}
export async function getBooking(req,res,next){
  try {const b=await Booking.findById(req.params.id).populate('owner','name email').populate('vehicle').populate('service');if(!b)return res.status(404).json({message:'Booking not found'});if(req.user.role==='owner'&&!b.owner._id.equals(req.user._id))return res.status(403).json({message:'Forbidden'});res.json(b);}catch(e){next(e);}
}
export async function updateStatus(req,res,next){
  try {
    const allowed=['received','in service','ready','delivered'];
    const {status}=req.body;
    if(!allowed.includes(status)) return res.status(400).json({message:'Invalid status'});
    const b=await Booking.findById(req.params.id);
    if(!b)return res.status(404).json({message:'Booking not found'});
    const order=['received','in service','ready','delivered'];
    if(order.indexOf(status)<order.indexOf(b.status))return res.status(400).json({message:'Status cannot move backwards'});
    b.status=status;b.statusHistory.push({status,changedBy:req.user._id});await b.save();
    const populated=await b.populate(['owner','vehicle','service']);
    req.io.to(`user:${b.owner._id}`).emit('booking:status', {bookingId:b._id,status,vehicle:populated.vehicle?.registrationNumber});
    res.json(populated);
  }catch(e){next(e);}
}
export async function revenueReport(req,res,next){
  try {
    const {from,to}=req.query; const match={status:{$ne:'cancelled'}};
    if(from||to) match.slotAt={...(from?{$gte:new Date(from)}:{}),...(to?{$lte:new Date(to)}:{})};
    const [summary,byService]=await Promise.all([
      Booking.aggregate([{$match:match},{$group:{_id:null,totalRevenue:{$sum:'$priceAtBooking'},bookingCount:{$sum:1},averageOrder:{$avg:'$priceAtBooking'}}},{$project:{_id:0,totalRevenue:1,bookingCount:1,averageOrder:{$round:['$averageOrder',2]}}}]),
      Booking.aggregate([{$match:match},{$lookup:{from:'services',localField:'service',foreignField:'_id',as:'serviceInfo'}},{$unwind:'$serviceInfo'},{$group:{_id:'$serviceInfo.name',revenue:{$sum:'$priceAtBooking'},bookings:{$sum:1}}},{$sort:{revenue:-1}}])
    ]);
    res.json({summary:summary[0]||{totalRevenue:0,bookingCount:0,averageOrder:0},byService});
  }catch(e){next(e);}
}
