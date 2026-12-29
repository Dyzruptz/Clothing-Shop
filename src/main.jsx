import React,{useState,useEffect,useLayoutEffect,useRef} from "react"
import {createRoot} from "react-dom/client"
import {ArrowUpRight, Search, ShoppingBag, Menu, X, MapPin, Heart, Check, User} from "lucide-react"
import "@fontsource/anton/latin-400.css"
import "@fontsource-variable/dm-sans"
import "./motion.css"
import "./style.css"
import "./entrance.css"
import "./store.css"
import Hero from "./Hero"
import {Grid,Panel} from "./Shop"
import {products,categories,remaining} from "./catalog"
import ProductPage from "./ProductPage"
import "./product.css"
import {loadBag,saveBag} from "./storage"
import {getSession,logout as clearSession} from "./auth"
import AuthPanel from "./AuthPanel"
import CheckoutPage from "./CheckoutPage"
import "./checkout.css"

function Logo(){
  return <svg className="logo" viewBox="0 0 155 70" aria-label="Graphic Tees" role="img">
    <ellipse cx="77" cy="35" rx="73" ry="31" stroke="currentColor" strokeWidth="3" fill="none"/>
    <text x="78" y="42" textAnchor="middle" fill="currentColor" style={{font:"italic 1000 18px DM Sans Variable",letterSpacing:"-.6px"}}>GRAPHIC TEES</text>
    {[ [27,57],[125,12] ].map(([x,y])=><path key={x} transform={`translate(${x} ${y})`} fill="currentColor" d="M0-12 Q1-1 12 0 Q1 1 0 12 Q-1 1-12 0 Q-1-1 0-12"/>)}
  </svg>
}
function readRoute(){
  const params=new URLSearchParams(location.search)
  const checkout=params.get("checkout")==="1"
  const p=checkout?null:products.find(item=>item.slug===params.get("product"))
  return {p,checkout,color:p?.alt && params.get("color")==="1"?1:0,size:params.get("size")||""}
}
function App(){
  const [route,setRoute]=useState(readRoute)
  const [bag,setBag]=useState(loadBag)
  const [user,setUser]=useState(getSession)
  const [panel,open]=useState(null)
  const [pendingCheckout,setPendingCheckout]=useState(false)
  const [justOrdered,setJustOrdered]=useState(false)
  const [filter,filterBy]=useState("All")
  const [menu,toggle]=useState(false)
  const [saved,setSaved]=useState(()=>{
    try{
      const names=JSON.parse(localStorage.getItem("gt.wishlist")||"[]")
      return products.map(p=>p.name).filter(name=>names.includes(name))
    }catch{return []}
  })
  const [added,notify]=useState(null)
  const header=useRef()
  const count=bag.reduce((n,r)=>n+r.qty,0)
  function addItem(p,color,size){
    if(!size||remaining(bag,p,color,size)<=0)return
    const row=bag.find(r=>r.p===p && r.size===size && r.color===color)
    setBag(row?bag.map(r=>r===row?{...r,qty:r.qty+1}:r):[...bag,{p,size,color,qty:1}])
    open(null)
    notify(p.name)
  }
  function navigate(url){
    open(null)
    toggle(false)
    notify(null)
    setJustOrdered(false)
    history.pushState({}, "",url)
    setRoute(readRoute())
  }
  function view(p,color=0,size=""){
    navigate("?product="+p.slug+"&color="+color+(size?"&size="+encodeURIComponent(size):""))
  }
  function startCheckout(){
    if(!bag.length)return
    if(!user){
      setPendingCheckout(true)
      open("Account")
      return
    }
    navigate("?checkout=1")
  }
  function handleAuthSuccess(loggedInUser){
    setUser(loggedInUser)
    const shouldGoCheckout=pendingCheckout||route.checkout
    setPendingCheckout(false)
    open(null)
    if(shouldGoCheckout && bag.length && !route.checkout){
      navigate("?checkout=1")
    }
  }
  function handleLogout(){
    clearSession()
    setUser(null)
    setPendingCheckout(false)
    open(null)
    if(route.checkout)navigate(location.pathname)
  }
  useEffect(()=>{saveBag(bag)},[bag])
  useEffect(()=>{
    if(route.checkout && !user){
      setPendingCheckout(true)
      open("Account")
    }
  },[route.checkout,user])
  useEffect(()=>{
    function sync(){open(null);toggle(false);setJustOrdered(false);setRoute(readRoute())}
    window.addEventListener("popstate",sync)
    return ()=>window.removeEventListener("popstate",sync)
  },[])
  useLayoutEffect(()=>{
    document.title=(route.checkout?"Checkout | ":route.p?route.p.name+" | ":"")+"Graphic Tees — Cebu, PH"
    if(location.hash==="#shop"||location.hash==="#stores")document.querySelector(location.hash)?.scrollIntoView({behavior:"instant"})
    else window.scrollTo({top:0,behavior:"instant"})
    header.current.classList.toggle("compact",window.scrollY>60)
  },[route])
  function save(name){
    const next=saved.includes(name)?saved.filter(n=>n!==name):[...saved,name]
    setSaved(next)
    try{localStorage.setItem("gt.wishlist",JSON.stringify(next))}catch{}
  }
  useEffect(()=>{
    if(!added)return
    const timer=setTimeout(()=>notify(null),3500)
    return ()=>clearTimeout(timer)
  },[added,count])
  useEffect(()=>{
    function scroll(){
      const y=Math.max(0,window.scrollY)
      const isCompact=header.current.classList.contains("compact")
      if(!isCompact && y>60)header.current.classList.add("compact")
      else if(isCompact && y<24)header.current.classList.remove("compact")
    }
    scroll()
    window.addEventListener("scroll",scroll,{passive:true})
    return ()=>window.removeEventListener("scroll",scroll)
  },[])
  function shop(category="All"){
    filterBy(category)
    toggle(false)
    if(route.p||route.checkout)return navigate(location.pathname+"#shop")
    document.getElementById("shop").scrollIntoView()
  }
  function home(e){e.preventDefault();navigate(location.pathname)}
  return <main id="home">
    <header ref={header} onKeyDown={e=>{if(e.key==="Escape")toggle(false)}}>
      <button className="mobile" aria-label="Menu" aria-expanded={menu} onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button>
      <a href="/" onClick={home}><Logo/></a>
      <nav className={menu?"show":""}>
        <button onClick={()=>shop()}>New arrivals</button>
        {categories.map(c=><button key={c} onClick={()=>shop(c)}>{c}</button>)}
        <a href="#stores" onClick={()=>toggle(false)}>Stores</a>
        <div className="mobileNavExtras">
          <button onClick={()=>{toggle(false);open("Wishlist")}}>
            <Heart size={18} fill={saved.length?"currentColor":"none"}/>
            Wishlist{saved.length?` (${saved.length})`:""}
          </button>
          <button className={user?"accountBtn signed":"accountBtn"} onClick={()=>{toggle(false);setPendingCheckout(false);open("Account")}}>
            <User size={18}/>
            {user?user.name:"Log in / Account"}
          </button>
        </div>
      </nav>
      <div className="tools" onClick={()=>toggle(false)}>
        <button aria-label="Search" onClick={()=>open("Search")}><Search/></button>
        <button className="mobileHide" aria-label="Wishlist" onClick={()=>open("Wishlist")}><Heart fill={saved.length?"currentColor":"none"}/></button>
        <button className={user?"accountBtn signed mobileHide":"accountBtn mobileHide"} aria-label={user?`Account (${user.name})`:"Log in"} title={user?user.name:"Log in"} onClick={()=>{setPendingCheckout(false);open("Account")}}><User/></button>
        <button aria-label="Bag" onClick={()=>open("Bag")}><ShoppingBag/><span key={count}>{count}</span></button>
      </div>
    </header>
    {route.checkout ? (
      !user ? <section className="checkoutPage">
        <div className="confirmBox">
          <h1>Log in to checkout</h1>
          <p className="confirmLead">Please sign in or create an account to continue checking out. Your bag is saved.</p>
          <div className="confirmActions">
            <button className="solid" onClick={()=>{setPendingCheckout(true);open("Account")}}>Log in / Create account <ArrowUpRight/></button>
            <button className="outlineBtn" onClick={()=>navigate(location.pathname)}>Back to shop</button>
          </div>
        </div>
      </section> : !bag.length && !justOrdered ? <section className="checkoutPage">
        <div className="confirmBox">
          <h1>Your bag is empty</h1>
          <p className="confirmLead">Add an item to your bag before checking out.</p>
          <div className="confirmActions">
            <button className="solid" onClick={()=>shop()}>Shop collection <ArrowUpRight/></button>
          </div>
        </div>
      </section> : <CheckoutPage
        user={user}
        setUser={setUser}
        bag={bag}
        onOrderPlaced={()=>{setJustOrdered(true);setBag([])}}
        onBack={()=>navigate(location.pathname)}
        openAccount={()=>{setPendingCheckout(false);open("Account")}}
      />
    ) : route.p?<ProductPage key={route.p.slug} {...{route,bag,open,view,saved,save,addItem,shop}}/>:<>
    <Hero open={open} shop={shop} />
    <div className="tape" aria-hidden="true">{[0,1].map(i=><div key={i}>{Array(3).fill(["Graphic Tees","Cebu, PH","Est. 2023"]).flat().map((s,j)=><span key={j}>{s} <b>✦</b></span>)}</div>)}</div>
    <section id="shop">
      <div className="bar"><h2>New arrivals</h2><div>{["All",...categories].map(s=><button key={s} aria-pressed={s===filter} onClick={()=>filterBy(s)}>{s}</button>)}</div></div>
      <Grid items={products.filter(p=>filter==="All"||filter===p.category)} {...{open,saved,save,view}}/>
    </section>
    <section className="categories">
      <h2>Shop by category</h2>
      <div>{categories.map(c=><button key={c} onClick={()=>shop(c)}>
        <img src={products.find(p=>p.category===c).photo} alt="" loading="lazy"/>
        <strong>{c}<ArrowUpRight/></strong>
      </button>)}</div>
    </section>
    </>}
    <footer id="stores">
      <a href="/" onClick={home} aria-label="Back to home"><Logo/></a>
      <div><small>Visit us in Cebu</small><span><MapPin/> Consolacion</span><span><MapPin/> Opon Merkado, Lapu-Lapu</span></div>
      <div><small>Follow Graphic Tees</small>
        <a href="https://web.facebook.com/profile.php?id=61557916839854">Facebook <ArrowUpRight/></a>
        <a href="https://www.tiktok.com/@graphictees45">TikTok <ArrowUpRight/></a>
      </div>
      <p>Storefront preview · Sample products and prices. Orders are disabled.</p>
    </footer>
    {added && !panel && <div className="toast" role="status" key={count}><Check/> {added} added
      <button onClick={()=>{notify(null);open("Bag")}}>View bag</button></div>}
    {panel==="Account"
      ? <AuthPanel user={user} pendingCheckout={pendingCheckout} onAuthSuccess={handleAuthSuccess} onLogout={handleLogout} close={()=>{setPendingCheckout(false);open(null)}} shop={shop}/>
      : panel && <Panel key={panel.p?.name||panel} {...{panel,open,bag,setBag,saved,save,shop,view,addItem,user}} onCheckout={startCheckout}/>}
  </main>
}
document.title="Graphic Tees — Cebu, PH"
createRoot(document.getElementById("root")).render(<App/>)
