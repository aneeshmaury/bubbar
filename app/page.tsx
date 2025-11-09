"use client";

import React from "react";

type MenuItem = { id:string; title:string; desc:string; price:number; img:string };
const MENU: MenuItem[] = [
  { id: "shrimp-heaven", title: "Shrimper's Heaven", desc: "Sampler of shrimp styles with sauces.", price: 24, img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=1200&auto=format&fit=crop" },
  { id: "surf-turf", title: "Lt. Dan's Surf & Turf", desc: "Steak, shrimp, fries.", price: 29, img: "https://images.unsplash.com/photo-1464219222984-216ebffaaf85?q=80&w=1200&auto=format&fit=crop" },
  { id: "cajun-pasta", title: "Cajun Shrimp Pasta", desc: "Creamy, spicy comfort.", price: 21, img: "https://images.unsplash.com/photo-1526318472351-c75fcf070305?q=80&w=1200&auto=format&fit=crop" }
];

type LocationT = { id:string; name:string; lat:number; lng:number; address:string };
const LOCATIONS: LocationT[] = [
  { id: "nyc", name: "Times Square, NYC", lat: 40.758, lng: -73.9855, address: "1501 Broadway, New York, NY" },
  { id: "santamonica", name: "Santa Monica Pier, CA", lat: 34.0092, lng: -118.497, address: "200 Santa Monica Pier, CA" },
  { id: "monterey", name: "Monterey, CA (Original)", lat: 36.6002, lng: -121.8947, address: "720 Cannery Row, Monterey, CA" }
];

const toRad = (d:number)=>d*Math.PI/180;
function haversine(lat1:number,lon1:number,lat2:number,lon2:number){
  const R=6371, dLat=toRad(lat2-lat1), dLon=toRad(lon2-lon1);
  const a=Math.sin(dLat/2)**2+Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(a));
}

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & {variant?:"primary"|"outline"|"ghost"}> = ({className="", variant="primary", ...p}) => (
  <button
    {...p}
    className={
      `inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors `+
      (variant==="primary"?`bg-sky-600 text-white hover:bg-sky-700 `:variant==="outline"?`border border-slate-300 bg-white hover:bg-slate-50 `:`text-slate-700 hover:bg-slate-100 `)+
      className
    }
  />
);
const Card: React.FC<{className?:string, children:React.ReactNode}> = ({className="", children}) => (
  <div className={`rounded-2xl border bg-white ${className}`}>{children}</div>
);
const CardContent: React.FC<{className?:string, children:React.ReactNode}> = ({className="", children}) => (
  <div className={`p-4 ${className}`}>{children}</div>
);
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({className="", ...p}) => (
  <input {...p} className={`h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-200 ${className}`} />
);
const Badge: React.FC<{className?:string, children:React.ReactNode}> = ({className="", children}) => (
  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${className}`}>{children}</span>
);

const GlobalFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Quicksand:wght@400;600;700&display=swap');
    .font-display { font-family: 'Pacifico', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif; }
    .font-sans-alt { font-family: 'Quicksand', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif; }
    body { background-image: linear-gradient(to bottom, #e0f2fe, white, #e0f2fe); color: #0f172a; }
  `}</style>
);

type User = { id:string; email:string };
type CartItem = { id:string; qty:number };

const auth = {
  current():User|null{ if (typeof window==='undefined') return null; const raw=localStorage.getItem('bg_user'); return raw?JSON.parse(raw):null; },
  signIn(u:User){ localStorage.setItem('bg_user', JSON.stringify(u)); },
  signOut(){ localStorage.removeItem('bg_user'); }
};

const CartContext = React.createContext<{items:CartItem[]; add:(id:string, qty?:number)=>void; remove:(id:string)=>void; clear:()=>void; setItems:React.Dispatch<React.SetStateAction<CartItem[]>>}>({items:[], add:()=>{}, remove:()=>{}, clear:()=>{}, setItems:(()=>{}) as unknown as React.Dispatch<React.SetStateAction<CartItem[]>>});
function useCart(){ return React.useContext(CartContext); }
function CartProvider({children}:{children:React.ReactNode}){
  const [items,setItems]=React.useState<CartItem[]>(()=>{ if(typeof window==='undefined') return []; const x=localStorage.getItem('bg_cart'); return x?JSON.parse(x):[]; });
  React.useEffect(()=>{ localStorage.setItem('bg_cart', JSON.stringify(items)); },[items]);
  const add=(id:string, qty=1)=>{ setItems(prev=>{ const copy=[...prev]; const i=copy.findIndex(it=>it.id===id); if(i>-1){ copy[i].qty+=qty; if(copy[i].qty<=0) copy.splice(i,1);} else if(qty>0){ copy.push({id, qty}); } return copy; }); };
  const remove=(id:string)=>setItems(prev=>prev.filter(i=>i.id!==id));
  const clear=()=>setItems([]);
  return <CartContext.Provider value={{items, add, remove, clear, setItems}}>{children}</CartContext.Provider>;
}

function applyCoupon(total:number, code:string){
  const c=code.trim().toUpperCase();
  if(c==='WELCOME10') return { ok:true, total:+(total*0.9).toFixed(2), note:'10% off applied' };
  if(c==='FREESHIP') return { ok:true, total, note:'Free shipping applied' };
  return { ok:false, total, note:'Invalid code' };
}

const useHashRoute = ()=>{
  const [path,setPath]=React.useState(()=> typeof window!=='undefined' ? (location.hash.replace(/^#/, '')||'/') : '/');
  React.useEffect(()=>{ const on=()=>setPath(location.hash.replace(/^#/, '')||'/'); window.addEventListener('hashchange',on); return ()=>window.removeEventListener('hashchange',on); },[]);
  const nav=(to:string)=>{ location.hash = to; };
  return { path, nav };
};

const Home:React.FC<{nav:(s:string)=>void}> = ({nav}) => (
  <section className="border-b border-slate-200">
    <div className="mx-auto max-w-7xl px-4 py-12 grid md:grid-cols-2 gap-8 items-center">
      <div>
        <h1 className="text-4xl sm:text-5xl font-black leading-tight tracking-tight font-sans-alt">
          Great Food. Great Fun. <span className="bg-gradient-to-r from-sky-600 to-teal-500 bg-clip-text text-transparent">All in One Dockside Vibe.</span>
        </h1>
        <p className="mt-4 text-lg text-slate-600 font-sans-alt">Seafood classics, cocktails, and a movie‑inspired experience. Dine in, order online, or book a table.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={()=>nav('/menu')}>View Menu</Button>
          <Button variant="outline" onClick={()=>nav('/locations')}>Find a Location</Button>
        </div>
        <div className="mt-6 flex items-center gap-4">
          <div className="flex items-center gap-1 text-amber-500">★★★★★</div>
          <p className="text-sm text-slate-500">4.8/5 from 25k+ diners</p>
        </div>
      </div>
      <div className="relative">
        <div className="rounded-3xl overflow-hidden shadow-2xl ring-1 ring-slate-200">
          <img src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1400&auto=format&fit=crop" alt="Seafood" className="object-cover h-[420px] w-full"/>
        </div>
      </div>
    </div>
  </section>
);

const MenuPage:React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-10">
    <h2 className="text-3xl font-black font-sans-alt">Signature plates</h2>
    <p className="text-slate-600 mt-2">Tap an item to add it to your order.</p>
    <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {MENU.map(item=> (
        <Card key={item.id} className="hover:shadow-lg overflow-hidden">
          <img src={item.img} alt={item.title} className="h-56 w-full object-cover"/>
          <CardContent>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{item.title}</h3>
              <Badge className="bg-rose-600 text-white border-rose-600">${item.price}</Badge>
            </div>
            <p className="text-sm text-slate-600 mt-1">{item.desc}</p>
            <AddToCartButton id={item.id}/>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

const LocationsPage:React.FC = () =>{
  const [me,setMe]=React.useState<{lat:number,lng:number}|null>(null);
  function locate(){ if(!navigator.geolocation) return alert('Geolocation not supported'); navigator.geolocation.getCurrentPosition(p=>setMe({lat:p.coords.latitude,lng:p.coords.longitude}),()=>alert('Unable to get location')); }
  const list=[...LOCATIONS].map(l=>({...l, dist: me? haversine(me.lat,me.lng,l.lat,l.lng):null})).sort((a,b)=>(a.dist??1e9)-(b.dist??1e9));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h2 className="text-3xl font-black font-sans-alt">Find a Bubba Gump near you</h2>
      <p className="text-slate-600 mt-2">Allow location to sort by distance.</p>
      <div className="mt-4 flex gap-2"><Button onClick={locate}>Use my location</Button></div>
      <div className="grid gap-3 mt-6">
        {list.map(loc=> (
          <div key={loc.id} className="rounded-2xl border p-4 flex items-center gap-3">
            <span className="text-sky-600">📍</span>
            <div className="min-w-0">
              <p className="font-semibold truncate">{loc.name}</p>
              <p className="text-xs text-slate-500">{loc.address}</p>
            </div>
            <div className="ml-auto text-sm text-slate-600">{loc.dist? `${loc.dist.toFixed(1)} km`:'—'}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ReservePage:React.FC = () =>{
  const [msg,setMsg]=React.useState("");
  function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget) as any) as any;
    if(!data.locationId||!data.date||!data.time||!data.name||!data.phone||!data.party){ setMsg('❌ Missing fields'); return; }
    const id=String(Date.now());
    const stash=JSON.parse(localStorage.getItem('bg_bookings')||'[]');
    stash.push({id,...data}); localStorage.setItem('bg_bookings', JSON.stringify(stash));
    setMsg('✅ Booking created #' + id);
    (e.currentTarget as HTMLFormElement).reset();
  }
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h2 className="text-3xl font-black font-sans-alt">Reserve a table</h2>
      <form onSubmit={submit} className="mt-6 grid gap-3">
        <select name="locationId" className="h-11 rounded-xl border px-3">
          {LOCATIONS.map(l=> <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <Input name="date" type="date" required />
        <Input name="time" type="time" required />
        <Input name="name" placeholder="Your name" required />
        <Input name="phone" placeholder="Phone" required />
        <Input name="party" type="number" min={1} defaultValue={2} required />
        <Button className="mt-1">Check availability & Book</Button>
      </form>
      {msg && <p className="mt-4 text-sm">{msg}</p>}
    </div>
  );
};

const CouponsPage:React.FC = () => (
  <div className="mx-auto max-w-3xl px-4 py-10">
    <h2 className="text-3xl font-black font-sans-alt">Coupon codes</h2>
    <ul className="mt-4 list-disc pl-6 text-slate-700">
      <li><b>WELCOME10</b> – 10% off your order</li>
      <li><b>FREESHIP</b> – Free shipping</li>
    </ul>
  </div>
);

const OrderPage:React.FC = ()=>{
  const { items, add, remove, clear, setItems } = useCart();
  const subtotal = items.reduce((sum,it)=>{ const m=MENU.find(m=>m.id===it.id); return sum+(m?m.price*it.qty:0); },0);
  const [code,setCode]=React.useState("");
  const [final,setFinal]=React.useState(subtotal);
  const [note,setNote]=React.useState("");
  React.useEffect(()=>setFinal(subtotal),[subtotal]);
  function apply(){ const out=applyCoupon(subtotal,code); setFinal(out.total); setNote(out.note); }
  return (
    <div className="mx-auto max-w-3xl px-4 py-10"> 
      <h2 className="text-3xl font-black font-sans-alt">Your order</h2>
      <div className="mt-6 grid gap-3">
        {items.length===0 && <p className="text-slate-600">Cart is empty. Add items from <a className="underline" href="#/menu">menu</a>.</p>}
        {items.map(it=>{ const m=MENU.find(m=>m.id===it.id)!; return (
          <div key={it.id} className="rounded-2xl border p-4 flex items-center gap-3">
            <img src={m.img} className="h-16 w-16 object-cover rounded-xl" alt=""/>
            <div className="min-w-0"><p className="font-semibold">{m.title}</p><p className="text-xs text-slate-500">${m.price} × {it.qty}</p></div>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="outline" onClick={()=>add(it.id,1)}>+</Button>
              <Button variant="outline" onClick={()=>add(it.id,-1)}>-</Button>
              <Button variant="outline" onClick={()=>remove(it.id)}>Remove</Button>
            </div>
          </div>
        );})}
      </div>
      <div className="mt-6 rounded-2xl border p-4">
        <div className="flex items-center gap-2">
          <Input value={code} onChange={e=>setCode(e.target.value)} placeholder="Coupon code (WELCOME10 / FREESHIP)"/>
          <Button onClick={apply}>Apply</Button>
        </div>
        {note && <p className="text-xs text-slate-500 mt-2">{note}</p>}
      </div>
      <div className="mt-6 text-right">
        <p className="text-lg">Subtotal: <b>${subtotal.toFixed(2)}</b></p>
        <p className="text-2xl mt-1">Total: <b>${final.toFixed(2)}</b></p>
        <Button className="mt-4" onClick={()=>{ clear(); alert('✅ Order placed!'); setItems([]); }}>Place order</Button>
      </div>
    </div>
  );
};

const SignIn:React.FC<{nav:(s:string)=>void}> = ({nav})=>{
  function onSubmit(e:React.FormEvent<HTMLFormElement>){ e.preventDefault(); const d=Object.fromEntries(new FormData(e.currentTarget) as any) as any; const users=JSON.parse(localStorage.getItem('bg_users')||'[]'); const u=users.find((x:any)=>x.email===d.email && x.password===d.password); if(!u) return alert('Invalid credentials'); auth.signIn({id:String(u.id), email:u.email}); nav('/account'); }
  return (
    <div className="mx-auto max-w-sm px-4 py-10">
      <h2 className="text-3xl font-black font-sans-alt">Sign in</h2>
      <form onSubmit={onSubmit} className="mt-6 grid gap-3">
        <Input name="email" type="email" placeholder="Email" required/>
        <Input name="password" type="password" placeholder="Password" required/>
        <Button>Sign in</Button>
      </form>
      <p className="text-sm mt-3 text-slate-600">No account? <a className="underline" href="#/signup">Sign up</a></p>
    </div>
  );
};

const SignUp:React.FC<{nav:(s:string)=>void}> = ({nav})=>{
  function onSubmit(e:React.FormEvent<HTMLFormElement>){ e.preventDefault(); const d=Object.fromEntries(new FormData(e.currentTarget) as any) as any; if(!d.email||!d.password||String(d.password).length<6) return alert('Invalid email/password'); const users=JSON.parse(localStorage.getItem('bg_users')||'[]'); if(users.some((x:any)=>x.email===d.email)) return alert('User exists'); const u={ id:Date.now(), email:d.email, password:d.password }; users.push(u); localStorage.setItem('bg_users', JSON.stringify(users)); auth.signIn({id:String(u.id), email:u.email}); nav('/account'); }
  return (
    <div className="mx-auto max-w-sm px-4 py-10">
      <h2 className="text-3xl font-black font-sans-alt">Create account</h2>
      <form onSubmit={onSubmit} className="mt-6 grid gap-3">
        <Input name="email" type="email" placeholder="Email" required/>
        <Input name="password" type="password" placeholder="Password (min 6)" required/>
        <Button variant="primary">Sign up</Button>
      </form>
      <p className="text-sm mt-3 text-slate-600">Already registered? <a className="underline" href="#/signin">Sign in</a></p>
    </div>
  );
};

const Account:React.FC<{nav:(s:string)=>void}> = ({nav})=>{
  const me=auth.current();
  if(!me) { if(typeof window!=="undefined") location.hash = '/signin'; return null; }
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h2 className="text-3xl font-black font-sans-alt">Your account</h2>
      <div className="mt-4 rounded-2xl border p-4"><p><b>Email:</b> {me.email}</p></div>
      <Button variant="outline" className="mt-6" onClick={()=>{ auth.signOut(); nav('/'); }}>Sign out</Button>
    </div>
  );
};

const SupportPage:React.FC = () => (
  <div className="mx-auto max-w-3xl px-4 py-10">
    <h2 className="text-3xl font-black font-sans-alt">Contact & Support</h2>
    <p className="text-slate-600 mt-2">Email: support@bubbagump.example • Phone: (800) 555‑0123</p>
    <form className="mt-6 grid gap-3" onSubmit={(e)=>{e.preventDefault(); alert("Thanks! We'll reply soon."); (e.currentTarget as HTMLFormElement).reset();}}>
      <Input name="name" placeholder="Your name" required/>
      <Input name="email" type="email" placeholder="Email" required/>
      <input name="message" placeholder="Message" className="h-28 w-full rounded-xl border px-3 py-2" required/>
      <Button>Send</Button>
    </form>
  </div>
);

const PrivacyPage:React.FC = () => (
  <div className="mx-auto max-w-3xl px-4 py-10">
    <h2 className="text-3xl font-black font-sans-alt">Privacy Policy</h2>
    <p className="text-slate-600 mt-2">We respect your privacy. We store only what is needed to run your session (cart, bookings) in your browser. We do not sell data. You may clear your data anytime by using your browser's storage settings.</p>
  </div>
);

const TermsPage:React.FC = () => (
  <div className="mx-auto max-w-3xl px-4 py-10">
    <h2 className="text-3xl font-black font-sans-alt">Terms of Service</h2>
    <ol className="mt-3 list-decimal pl-6 text-slate-700">
      <li>Demo site for educational purposes; not a real store.</li>
      <li>Orders are simulated; no payments processed.</li>
      <li>Bookings are stored locally in your browser.</li>
    </ol>
  </div>
);

const App:React.FC = ()=>{
  const { path, nav } = useHashRoute();
  React.useEffect(()=>{ if(!location.hash) location.hash='/'; },[]);
  const { items } = useCart();
  const count = items.reduce((s,i)=>s+i.qty,0);
  return (
    <div className="min-h-screen"> 
      <GlobalFonts/>
      <header className="sticky top-0 z-50 backdrop-blur bg-white/70 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <a onClick={()=>nav('/')} className="flex items-center gap-2 cursor-pointer">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sky-500 to-teal-500 grid place-items-center shadow-inner text-white">🐟</div>
            <span className="font-display text-2xl leading-none text-sky-700">Bubba Gump</span>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-sm font-sans-alt">
            <a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/menu')}>Menu</a>
            <a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/locations')}>Locations</a>
            <a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/reserve')}>Reserve</a>
            <a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/order')}>Order</a>
            <a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/coupons')}>Coupons</a>
            <a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/account')}>Account</a>
          </nav>
          <div className="flex items-center gap-2">
            <a className="px-4 py-2 text-sm rounded-xl border border-slate-300 bg-white hover:bg-slate-50 cursor-pointer" onClick={()=>nav('/signin')}>Sign in</a>
            <a className="px-4 py-2 text-sm rounded-xl bg-gradient-to-r from-sky-600 to-teal-500 text-white cursor-pointer" onClick={()=>nav('/signup')}>Sign up</a>
            <a className="relative px-3 py-2 rounded-xl border cursor-pointer" onClick={()=>nav('/order')}>
              🛒{count>0 && <span className="absolute -top-1 -right-1 text-[10px] bg-teal-600 text-white rounded-full px-1">{count}</span>}
            </a>
          </div>
        </div>
      </header>

      {path==='/' && (<><Home nav={nav}/><MenuPage/><LocationsPage/><ReservePage/><CouponsPage/></>)}
      {path==='/menu' && <MenuPage/>}
      {path==='/locations' && <LocationsPage/>}
      {path==='/reserve' && <ReservePage/>}
      {path==='/coupons' && <CouponsPage/>}
      {path==='/order' && <OrderPage/>}
      {path==='/signin' && <SignIn nav={nav}/>}
      {path==='/signup' && <SignUp nav={nav}/>}
      {path==='/account' && <Account nav={nav}/>}
      {path==='/support' && <SupportPage/>}
      {path==='/privacy' && <PrivacyPage/>}
      {path==='/terms' && <TermsPage/>}

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="mx-auto max-w-7xl px-4 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sky-500 to-teal-500 grid place-items-center text-white">🐟</div>
              <span className="font-display text-2xl text-sky-700">Bubba Gump</span>
            </div>
            <p className="text-slate-600 mt-3 text-sm font-sans-alt">From Monterey since 1996.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 font-sans-alt">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-600 font-sans-alt">
              <li><a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/menu')}>Menu</a></li>
              <li><a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/locations')}>Locations</a></li>
              <li><a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/reserve')}>Reserve</a></li>
              <li><a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/order')}>Order</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 font-sans-alt">Support</h4>
            <ul className="space-y-2 text-sm text-slate-600 font-sans-alt">
              <li><a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/support')}>Contact</a></li>
              <li><a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/privacy')}>Privacy</a></li>
              <li><a className="hover:text-sky-700 cursor-pointer" onClick={()=>nav('/terms')}>Terms</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 font-sans-alt">Follow</h4>
            <div className="flex items-center gap-3 text-slate-600">
              <span className="hover:text-sky-700 cursor-pointer">📸</span>
              <span className="hover:text-sky-700 cursor-pointer">🐦</span>
              <span className="hover:text-sky-700 cursor-pointer">📘</span>
            </div>
            <p className="text-xs text-slate-500 mt-3 font-sans-alt">© {new Date().getFullYear()} Bubba Gump Shrimp Co.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

const AddToCartButton:React.FC<{id:string}> = ({id})=>{
  const { add } = useCart();
  const [ok,setOk]=React.useState(false);
  return (
    <div className="mt-3 flex items-center gap-3">
      <Button onClick={()=>{ add(id,1); setOk(true); setTimeout(()=>setOk(false),1200); }}>Add to cart</Button>
      {ok && <span className="text-sm text-teal-700">✓ Added</span>}
      <a href="#/order" className="text-sm text-sky-700 underline">Go to cart</a>
    </div>
  );
};

const AppWithProviders:React.FC = ()=> (<CartProvider><App/></CartProvider>);

export default AppWithProviders;
