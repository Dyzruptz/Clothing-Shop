import React,{useState,useEffect,useRef} from "react"
import {createRoot} from "react-dom/client"
import {ArrowUpRight, Search, ShoppingBag, Menu, X, MapPin, Heart, Check} from "lucide-react"
import "@fontsource/anton/latin-400.css"
import "@fontsource-variable/dm-sans"
import "./motion.css"
import "./style.css"
import "./entrance.css"
import "./store.css"
import Hero from "./Hero"
import {Grid,Panel} from "./Shop"
import {products,categories} from "./catalog"

function Logo(){
  return <svg className="logo" viewBox="0 0 155 70" aria-label="Graphic Tees" role="img">
    <ellipse cx="77" cy="35" rx="73" ry="31" stroke="currentColor" strokeWidth="3" fill="none"/>
    <text x="78" y="42" textAnchor="middle" fill="currentColor" style={{font:"italic 1000 18px DM Sans Variable",letterSpacing:"-.6px"}}>GRAPHIC TEES</text>
    {[ [27,57],[125,12] ].map(([x,y])=><path key={x} transform={`translate(${x} ${y})`} fill="currentColor" d="M0-12 Q1-1 12 0 Q1 1 0 12 Q-1 1-12 0 Q-1-1 0-12"/>)}
  </svg>
}
function App(){
  const [bag,setBag]=useState([])
  const [panel,open]=useState(null)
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
    let last=window.scrollY
    function scroll(){
      const y=Math.max(0,window.scrollY)
      if(Math.abs(y-last)<10 && y>90)return
      header.current.classList.toggle("away",y>90 && y>last && !menu)
      last=y
    }
    window.addEventListener("scroll",scroll,{passive:true})
    return ()=>window.removeEventListener("scroll",scroll)
  },[menu])
  function shop(category="All"){
    filterBy(category)
    toggle(false)
    document.getElementById("shop").scrollIntoView()
  }
  return <main id="home">
    <header ref={header} onKeyDown={e=>{if(e.key==="Escape")toggle(false)}}>
      <button className="mobile" aria-label="Menu" aria-expanded={menu} onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button>
      <a href="#home" onClick={()=>toggle(false)}><Logo/></a>
      <nav className={menu?"show":""}>
        <button onClick={()=>shop()}>New arrivals</button>
        {categories.map(c=><button key={c} onClick={()=>shop(c)}>{c}</button>)}
        <a href="#stores" onClick={()=>toggle(false)}>Stores</a>
      </nav>
      <div className="tools" onClick={()=>toggle(false)}>
        <button aria-label="Search" onClick={()=>open("Search")}><Search/></button>
        <button aria-label="Wishlist" onClick={()=>open("Wishlist")}><Heart fill={saved.length?"currentColor":"none"}/></button>
        <button aria-label="Bag" onClick={()=>open("Bag")}><ShoppingBag/><span key={count}>{count}</span></button>
      </div>
    </header>
    <Hero open={open} shop={shop} />
    <div className="tape" aria-hidden="true">{[0,1].map(i=><div key={i}>{Array(3).fill(["Graphic Tees","Cebu, PH","Est. 2023"]).flat().map((s,j)=><span key={j}>{s} <b>✦</b></span>)}</div>)}</div>
    <section id="shop">
      <div className="bar"><h2>New arrivals</h2><div>{["All",...categories].map(s=><button key={s} aria-pressed={s===filter} onClick={()=>filterBy(s)}>{s}</button>)}</div></div>
      <Grid items={products.filter(p=>filter==="All"||filter===p.category)} {...{open,saved,save}}/>
    </section>
    <section className="categories">
      <h2>Shop by category</h2>
      <div>{categories.map(c=><button key={c} onClick={()=>shop(c)}>
        <img src={products.find(p=>p.category===c).photo} alt="" loading="lazy"/>
        <strong>{c}<ArrowUpRight/></strong>
      </button>)}</div>
    </section>
    <footer id="stores">
      <a href="#home" aria-label="Back to top"><Logo/></a>
      <div><small>Visit us in Cebu</small><span><MapPin/> Consolacion</span><span><MapPin/> Opon Merkado, Lapu-Lapu</span></div>
      <div><small>Follow Graphic Tees</small>
        <a href="https://web.facebook.com/profile.php?id=61557916839854">Facebook <ArrowUpRight/></a>
        <a href="https://www.tiktok.com/@graphictees45">TikTok <ArrowUpRight/></a>
      </div>
      <p>Storefront preview · Sample products and prices. Orders are disabled.</p>
    </footer>
    {added && !panel && <div className="toast" role="status" key={count}><Check/> {added} added
      <button onClick={()=>{notify(null);open("Bag")}}>View bag</button></div>}
    {panel && <Panel key={panel.p?.name||panel} {...{panel,open,bag,setBag,saved,save,shop,notify}}/>}
  </main>
}
document.title="Graphic Tees — Cebu, PH"
createRoot(document.getElementById("root")).render(<App/>)
