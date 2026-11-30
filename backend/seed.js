import 'dotenv/config';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';
import Service from './models/Service.js';
await connectDB();
const accounts=[
 {name:'GarageGo Admin',email:'admin@garagego.demo',password:'Admin@12345',role:'admin'},
 {name:'Demo Garage Manager',email:'manager@garagego.demo',password:'Manager@12345',role:'garage_manager'},
 {name:'Demo Vehicle Owner',email:'owner@garagego.demo',password:'Owner@12345',role:'owner'}
];
for(const a of accounts){const password=await bcrypt.hash(a.password,12);await User.findOneAndUpdate({email:a.email},{...a,password},{upsert:true,new:true,setDefaultsOnInsert:true});}
const services=[
 {name:'General Service',description:'Periodic inspection, fluids and basic maintenance',price:2499,durationMinutes:120},
 {name:'Oil Change',description:'Engine oil and filter replacement',price:999,durationMinutes:45},
 {name:'Brake Inspection',description:'Brake pads, discs and brake fluid inspection',price:799,durationMinutes:45},
 {name:'Full Car Wash',description:'Exterior wash and interior vacuum',price:499,durationMinutes:40},
 {name:'AC Service',description:'AC performance check and cleaning',price:1499,durationMinutes:90}
];
for(const s of services) await Service.findOneAndUpdate({name:s.name},s,{upsert:true,new:true,setDefaultsOnInsert:true});
console.log('Seed complete. Demo accounts and services are ready.');process.exit(0);
