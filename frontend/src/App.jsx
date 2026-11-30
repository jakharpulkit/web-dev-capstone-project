import React,{useEffect,useState}from'react';import{Routes,Route,Link,useNavigate}from'react-router-dom';import{io}from'socket.io-client';import{api}from'./api';import{useAuth}from'./AuthContext';import ProtectedRoute from'./ProtectedRoute';
const SOCKET=import.meta.env.VITE_SOCKET_URL||'http://localhost:5000';
function Shell({children}){const{user,logout}=useAuth();return <><header><Link className="brand" to="/">Garage<span>Go</span></Link><nav>{user?<><Link to="/dashboard">Dashboard</Link><Link to="/vehicles">Vehicles</Link><Link to="/book">Book service</Link>{user.role!=='owner'&&<>
  <Link to="/reports">Reports</Link>
  <Link to="/services">Manage Services</Link>
</>}<span className="role">{user.role.replace('_',' ')}</span><button className="ghost" onClick={logout}>Logout</button></>:<><Link to="/login">Login</Link><Link className="nav-cta" to="/register">Create account</Link></>}</nav></header><main>{children}</main><footer>GarageGo · Smarter vehicle care</footer></>}
function Home(){return <Shell><section className="hero"><div className="eyebrow">YOUR CAR. OUR CARE.</div><h1>Vehicle servicing,<br/><em>without the guesswork.</em></h1><p>Book trusted service slots, keep every vehicle organised, and follow your car’s progress from check-in to delivery.</p><div className="actions"><Link className="primary" to="/register">Get started</Link><Link className="secondary" to="/login">Sign in</Link></div><div className="stats"><div><b>01</b><span>Register vehicle</span></div><div><b>02</b><span>Choose a service</span></div><div><b>03</b><span>Track live progress</span></div></div></section></Shell>}
function AuthPage({mode}){const{login,register}=useAuth();const nav=useNavigate();const[form,setForm]=useState({name:'',email:'',password:''});const[error,setError]=useState('');const[busy,setBusy]=useState(false);async function submit(e){e.preventDefault();setBusy(true);setError('');try{mode==='login'?await login(form.email,form.password):await register(form.name,form.email,form.password);nav('/dashboard');}catch(x){setError(x.message);}finally{setBusy(false);}}return <Shell><div className="auth card"><div className="eyebrow">{mode==='login'?'WELCOME BACK':'JOIN GARAGEGO'}</div><h2>{mode==='login'?'Sign in to your garage':'Create your owner account'}</h2><form onSubmit={submit}>{mode==='register'&&<label>Full name<input required minLength="2" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}<label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<p className="error">{error}</p>}<button className="primary full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button></form><p className="muted">{mode==='login'?'New to GarageGo? ':'Already registered? '}<Link to={mode==='login'?'/register':'/login'}>{mode==='login'?'Create an account':'Sign in'}</Link></p></div></Shell>}
function Dashboard(){const{user}=useAuth();const[data,setData]=useState({bookings:[],vehicles:[]});const[notice,setNotice]=useState('');useEffect(()=>{Promise.all([api('/bookings'),api('/vehicles').catch(()=>[])]).then(([bookings,vehicles])=>setData({bookings,vehicles})).catch(e=>setNotice(e.message));const socket=io(SOCKET);if(user)socket.emit('join:user',user.id);socket.on('booking:status',d=>{setNotice(`Update: your vehicle service is now "${d.status}".`);api('/bookings').then(bookings=>setData(x=>({...x,bookings})));});return()=>socket.disconnect();},[user]);return <Shell><div className="pagehead"><div><div className="eyebrow">OVERVIEW</div><h2>Hello, {user.name.split(' ')[0]}.</h2><p className="muted">Here’s what’s happening with your garage.</p></div><Link className="primary" to="/book">＋ Book a service</Link></div>{notice&&<div className="notice">{notice}</div>}<div className="metrics"><div className="metric"><span>Vehicles</span><b>{data.vehicles.length}</b></div><div className="metric"><span>Total bookings</span><b>{data.bookings.length}</b></div><div className="metric"><span>Active jobs</span><b>{data.bookings.filter(b=>!['delivered','cancelled'].includes(b.status)).length}</b></div></div><section className="card"><h3>Recent service bookings</h3>{data.bookings.length===0?<p className="muted">No bookings yet. Add a vehicle and book your first service.</p>:<div className="tablewrap"><table><thead><tr><th>Vehicle</th><th>Service</th><th>Slot</th><th>Status</th></tr></thead><tbody>{data.bookings.map(b=><tr key={b._id}><td>{b.vehicle?.registrationNumber||'Vehicle'}</td><td>{b.service?.name}</td><td>{new Date(b.slotAt).toLocaleString()}</td><td><span className="pill">{b.status}</span></td></tr>)}</tbody></table></div>}</section></Shell>}
function Vehicles(){const[rows,setRows]=useState([]);const[form,setForm]=useState({registrationNumber:'',make:'',model:'',year:new Date().getFullYear(),fuelType:'petrol'});const[msg,setMsg]=useState('');async function load(){setRows(await api('/vehicles'));}useEffect(()=>{load().catch(e=>setMsg(e.message));},[]);async function submit(e){e.preventDefault();try{await api('/vehicles',{method:'POST',body:JSON.stringify({...form,year:Number(form.year)})});setMsg('Vehicle added successfully');setForm({registrationNumber:'',make:'',model:'',year:new Date().getFullYear(),fuelType:'petrol'});load();}catch(e){setMsg(e.message);}}return <Shell><div className="pagehead"><div><div className="eyebrow">MY GARAGE</div><h2>Your vehicles</h2></div></div><div className="two"><section className="card"><h3>Add a vehicle</h3><form onSubmit={submit}><label>Registration number<input required placeholder="DL01AB1234" value={form.registrationNumber} onChange={e=>setForm({...form,registrationNumber:e.target.value})}/></label><label>Make<input required value={form.make} onChange={e=>setForm({...form,make:e.target.value})}/></label><label>Model<input required value={form.model} onChange={e=>setForm({...form,model:e.target.value})}/></label><label>Year<input type="number" required min="1980" max="2100" value={form.year} onChange={e=>setForm({...form,year:e.target.value})}/></label><label>Fuel type<select value={form.fuelType} onChange={e=>setForm({...form,fuelType:e.target.value})}>{['petrol','diesel','electric','hybrid','cng'].map(x=><option key={x}>{x}</option>)}</select></label><button className="primary full">Save vehicle</button>{msg&&<p className="muted">{msg}</p>}</form></section><section className="card"><h3>Registered vehicles</h3>{rows.map(v=><div className="vehicle" key={v._id}><div className="caricon">▰</div><div><b>{v.make} {v.model}</b><p className="muted">{v.registrationNumber} · {v.year} · {v.fuelType}</p></div></div>)}{!rows.length&&<p className="muted">Your saved vehicles will appear here.</p>}</section></div></Shell>}
function Book(){const[vehicles,setVehicles]=useState([]),[services,setServices]=useState([]);const[form,setForm]=useState({vehicle:'',service:'',slotAt:'',notes:''});const[msg,setMsg]=useState('');useEffect(()=>{Promise.all([api('/vehicles'),api('/services')]).then(([v,s])=>{setVehicles(v);setServices(s);setForm(f=>({...f,vehicle:v[0]?._id||'',service:s[0]?._id||''}));}).catch(e=>setMsg(e.message));},[]);async function submit(e){e.preventDefault();try{await api('/bookings',{method:'POST',body:JSON.stringify(form)});setMsg('Booking confirmed. Track progress on your dashboard.');}catch(e){setMsg(e.message);}}return <Shell><div className="auth card wide"><div className="eyebrow">NEW APPOINTMENT</div><h2>Book a service slot</h2>{!vehicles.length?<p>Add a vehicle before booking. <Link to="/vehicles">Go to vehicles</Link></p>:<form onSubmit={submit}><label>Vehicle<select required value={form.vehicle} onChange={e=>setForm({...form,vehicle:e.target.value})}>{vehicles.map(v=><option value={v._id} key={v._id}>{v.registrationNumber} — {v.make} {v.model}</option>)}</select></label><label>Service<select required value={form.service} onChange={e=>setForm({...form,service:e.target.value})}>{services.map(s=><option value={s._id} key={s._id}>{s.name} — ₹{s.price}</option>)}</select></label><label>Preferred date and time<input type="datetime-local" required value={form.slotAt} onChange={e=>setForm({...form,slotAt:e.target.value})}/></label><label>Notes (optional)<textarea rows="3" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label><button className="primary full">Confirm booking</button></form>}{msg&&<p className="notice">{msg}</p>}</div></Shell>}
function Reports(){const[data,setData]=useState(null),[err,setErr]=useState('');useEffect(()=>{api('/bookings/reports/revenue').then(setData).catch(e=>setErr(e.message));},[]);return <Shell><div className="eyebrow">GARAGE ANALYTICS</div><h2>Revenue report</h2>{err&&<p className="error">{err}</p>}{data&&<><div className="metrics"><div className="metric"><span>Total revenue</span><b>₹{data.summary.totalRevenue.toLocaleString('en-IN')}</b></div><div className="metric"><span>Bookings</span><b>{data.summary.bookingCount}</b></div><div className="metric"><span>Average order</span><b>₹{Math.round(data.summary.averageOrder).toLocaleString('en-IN')}</b></div></div><section className="card"><h3>Revenue by service</h3>{data.byService.map(s=><div className="reportrow" key={s._id}><span>{s._id} <small>({s.bookings} bookings)</small></span><b>₹{s.revenue.toLocaleString('en-IN')}</b></div>)}</section></>}</Shell>}

function ManageServices() {
  const { user } = useAuth();

  const [services, setServices] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const emptyForm = {
    name: '',
    description: '',
    price: '',
    durationMinutes: 30
  };

  const [form, setForm] = useState(emptyForm);

  async function loadServices() {
    const data = await api('/services');
    setServices(data);
  }

  useEffect(() => {
    loadServices().catch(e => setMsg(e.message));
  }, []);

  async function submit(e) {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        durationMinutes: Number(form.durationMinutes)
      };

      if (editing) {
        await api(`/services/${editing}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        setMsg('Service updated successfully!');
      } else {
        await api('/services', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setMsg('Service added successfully!');
      }

      setForm(emptyForm);
      setEditing(null);
      await loadServices();
    } catch (e) {
      setMsg(e.message);
    }
  }

  function editService(service) {
    setEditing(service._id);
    setForm({
      name: service.name,
      description: service.description || '',
      price: service.price,
      durationMinutes: service.durationMinutes
    });
    setMsg('');
  }

  async function deleteService(id) {
    if (!window.confirm('Deactivate this service?')) return;

    try {
      await api(`/services/${id}`, { method: 'DELETE' });
      setMsg('Service deactivated successfully!');
      await loadServices();
    } catch (e) {
      setMsg(e.message);
    }
  }

  return (
    <Shell>
      <div className="pagehead">
        <div>
          <div className="eyebrow">SERVICE MANAGEMENT</div>
          <h2>Manage Services</h2>
        </div>
      </div>

      <div className="two">
        <section className="card">
          <h3>{editing ? 'Edit Service' : 'Add New Service'}</h3>

          <form onSubmit={submit}>
            <label>
              Service name
              <input required value={form.name}
                onChange={e => setForm({...form, name:e.target.value})} />
            </label>

            <label>
              Description
              <textarea value={form.description}
                onChange={e => setForm({...form, description:e.target.value})} />
            </label>

            <label>
              Price (₹)
              <input type="number" min="0" required value={form.price}
                onChange={e => setForm({...form, price:e.target.value})} />
            </label>

            <label>
              Duration (minutes)
              <input type="number" min="15" required value={form.durationMinutes}
                onChange={e => setForm({...form, durationMinutes:e.target.value})} />
            </label>

            <button className="primary full">
              {editing ? 'Update Service' : 'Add Service'}
            </button>

            {editing && (
              <button type="button" className="ghost"
                onClick={() => {
                  setEditing(null);
                  setForm(emptyForm);
                }}>
                Cancel Edit
              </button>
            )}
          </form>

          {msg && <p className="notice">{msg}</p>}
        </section>

        <section className="card">
          <h3>Available Services</h3>

          {services.map(service => (
            <div className="reportrow" key={service._id}>
              <div>
                <b>{service.name}</b>
                <p className="muted">{service.description}</p>
                <small>₹{service.price} · {service.durationMinutes} minutes</small>
              </div>

              <div>
                <button className="ghost" onClick={() => editService(service)}>
                  Edit
                </button>

                {user.role === 'admin' && (
                  <button className="ghost"
                    onClick={() => deleteService(service._id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}

          {!services.length && <p className="muted">No active services found.</p>}
        </section>
      </div>
    </Shell>
  );
}
function AdminUsers(){const[users,setUsers]=useState([]),[err,setErr]=useState('');useEffect(()=>{api('/admin/users').then(setUsers).catch(e=>setErr(e.message));},[]);return <Shell><h2>Platform users</h2>{err&&<p className="error">{err}</p>}<section className="card">{users.map(u=><div className="reportrow" key={u._id}><span>{u.name} · {u.email}</span><b>{u.role}</b></div>)}</section></Shell>}
export default function App(){return <Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/><Route path="/vehicles" element={<ProtectedRoute roles={['owner','admin']}><Vehicles/></ProtectedRoute>}/><Route path="/book" element={<ProtectedRoute roles={['owner']}><Book/></ProtectedRoute>}/><Route path="/reports" element={<ProtectedRoute roles={['garage_manager','admin']}><Reports/></ProtectedRoute>}/><Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers/></ProtectedRoute>}/><Route path="*" element={<Home/>}/></Routes>}
<Route path="/services" element={
  <ProtectedRoute roles={['garage_manager','admin']}>
    <ManageServices/>
  </ProtectedRoute>
}/>