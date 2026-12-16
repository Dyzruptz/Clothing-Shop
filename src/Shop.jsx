import React, {useRef, useLayoutEffect, useState} from "react"
import {X, Plus, Minus, ArrowUpRight, Heart} from "lucide-react"
import {products} from "./catalog"

export const price = n => "₱" + n.toLocaleString("en-PH")
const photo=(p,color)=>color ? p.alt : p.photo

function Swatches({p,color,choose}){
  if(!p.colors)return null
  return <div className="swatches">{p.colors.map(([label,hex],i)=>
    <button key={label} title={label} aria-label={label} aria-pressed={color===i}
      onClick={()=>choose(i)}><i style={{background:hex}}/></button>
  )}</div>
}

function Card({p,open,saved,save}){
  const [color,choose]=useState(0)
  const liked=saved.includes(p.name)
  return <div className="product">
    <button className="card" onClick={()=>open({p,color})}>
      <div><img key={color} src={photo(p,color)} alt="" loading="lazy"/><span><Plus/></span></div>
      <strong>{p.name}</strong> {price(p.price)}
    </button>
    <button className="heart" aria-pressed={liked} aria-label={(liked?"Unsave ":"Save ")+p.name}
      onClick={()=>save(p.name)}><Heart size={19} fill={liked?"currentColor":"none"}/></button>
    <Swatches {...{p,color,choose}}/>
  </div>
}

export function Grid({items=products,...props}){
  return <div className="grid">{items.map(p=><Card key={p.name} p={p} {...props}/>)}</div>
}

export function Panel({panel,open,bag,setBag,saved,save,shop,notify}){
  const dialog=useRef()
  const {p,anchor}=typeof panel==="object"?panel:{}
  const [color,choose]=useState(panel.color||0)
  const [size,select]=useState("")
  const [query,search]=useState("")
  const close=()=>open(null)

  useLayoutEffect(()=>{
    const d=dialog.current
    const overflow=document.body.style.overflow
    d.showModal()
    document.body.style.overflow="hidden"
    function place(){
      if(!anchor)return
      if(matchMedia("(max-width: 760px)").matches){
        d.style.removeProperty("left")
        d.style.removeProperty("top")
        return
      }
      const r=anchor.getBoundingClientRect()
      const gap=16
      const left=r.left-gap-d.offsetWidth
      const headerBottom=document.querySelector("header").getBoundingClientRect().bottom
      const top=Math.max(headerBottom+gap,r.top+r.height/2-d.offsetHeight/2)
      const fit=(v,max)=>Math.max(gap,Math.min(v,max-gap))
      d.style.left=fit(left>=gap?left:r.right+gap,innerWidth-d.offsetWidth)+"px"
      d.style.top=fit(top,innerHeight-d.offsetHeight)+"px"
    }
    place()
    const observer=new ResizeObserver(place)
    observer.observe(d)
    window.addEventListener("resize",place)
    return ()=>{
      observer.disconnect()
      window.removeEventListener("resize",place)
      d.close()
      document.body.style.overflow=overflow
    }
  },[anchor])

  const change=(index,delta)=>setBag(bag.map((row,i)=>i===index?{...row,qty:row.qty+delta}:row).filter(r=>r.qty))
  function add(){
    const index=bag.findIndex(r=>r.p===p && r.size===size && r.color===color)
    if(index<0)setBag([...bag,{p,size,color,qty:1}])
    else change(index,1)
    close()
    notify(p.name)
  }
  const matches=products.filter(item=>panel==="Wishlist"?saved.includes(item.name):
    (item.name+" "+item.category).toLowerCase().includes(query.trim().toLowerCase()))
  const browse=()=>{close();shop()}
  return <dialog className={p?(anchor?"preview anchored":"preview"):""} ref={dialog}
    onCancel={close} aria-label={p?.name||panel} onClick={e=>{if(e.target===dialog.current)close()}}>
    <article>
      <div className="panelTop">{p?"Product details":panel}<button aria-label="Close" onClick={close}><X/></button></div>
      {p ? <>
        <div className="summary">
          <img className="detail" src={photo(p,color)} alt=""/>
          <div><h2>{p.name}</h2>{price(p.price)}</div>
        </div>
        {p.colors && <div className="colors">{p.colors[color][0]} <Swatches {...{p,color,choose}}/></div>}
        <p>Choose size</p>
        <div className="sizes">{(p.sizes||["S","M","L","XL"]).map(s=><button key={s} aria-pressed={s===size} onClick={()=>select(s)}>{s}</button>)}</div>
        <button className="solid" disabled={!size} onClick={add}>Add to bag <Plus/></button>
      </> : panel==="Bag" ? <>
        {!bag.length && <h2>Your bag is empty</h2>}
        {bag.map(({p,size,qty,color},i)=><div className="row" key={p.name+size+color}>
          <img src={photo(p,color)} alt=""/>
          <div><strong>{p.name}</strong><p>{p.colors && p.colors[color][0]+" · "}Size {size} · {price(p.price*qty)}</p>
            <button aria-label="Decrease quantity" onClick={()=>change(i,-1)}><Minus size={16}/></button> {qty} <button aria-label="Increase quantity" onClick={()=>change(i,1)}><Plus size={16}/></button>
          </div>
        </div>)}
        {!!bag.length && <><h2>Subtotal {price(bag.reduce((sum,r)=>sum+r.qty*r.p.price,0))}</h2><p>Preview only. Checkout is unavailable.</p></>}
        <button className="solid" onClick={browse}>Shop collection <ArrowUpRight/></button>
      </> : <>
        {panel==="Search" && <input autoFocus type="search" placeholder="Search products" aria-label="Search products" value={query} onChange={e=>search(e.target.value)}/>}
        {matches.length?<Grid items={matches} {...{open,saved,save}}/>:panel==="Search"?<p>No matches. Try another name.</p>:<>
          <p>Tap the heart on a product to save it here.</p>
          <button className="solid" onClick={browse}>Shop collection <ArrowUpRight/></button>
        </>}
      </>}
    </article>
  </dialog>
}
