import React, {useState, useLayoutEffect, useRef} from "react"
import {animate} from "animejs"
import {ArrowLeft, ArrowRight, ArrowUpRight, Plus} from "lucide-react"
import {products, looks} from "./catalog"
import {price} from "./Shop"

// Percentages refer to the original photograph, before responsive cropping.
const pins = [
  [[0,74,45],[1,70,12]],
  [[3,54,39]],
  [[2,48,38]]
]

export default function Hero({open,shop}){
  const [index,set]=useState(0)
  const look=looks[index]
  const photos=useRef(null)
  const previous=useRef(index)
  const touch=useRef(null)
  const move=delta=>set(i=>(i+delta+looks.length)%looks.length)

  useLayoutEffect(()=>{
    const old=previous.current
    previous.current=index
    if(old===index || matchMedia("(prefers-reduced-motion: reduce)").matches)return
    // Keep the last image underneath while the next one fades in.
    const frames=photos.current.children
    const outgoing=frames[old]
    outgoing.style.visibility="visible"
    const hide=()=>{outgoing.style.visibility=""}
    const fade=animate(frames[index],{
      opacity:[0,1], duration:320, ease:"outQuad", onComplete:hide
    })
    return ()=>{fade.revert();hide()}
  },[index])

  function start(e){
    touch.current=e.touches.length===1 && !e.target.closest("button") ? e.touches[0] : null
  }
  function finish(e){
    if(!touch.current)return
    const dx=e.changedTouches[0].clientX-touch.current.clientX
    const dy=e.changedTouches[0].clientY-touch.current.clientY
    touch.current=null
    if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1)
  }

  return <section className="campaign" aria-label="Shop the look" aria-roledescription="carousel"
    onTouchStart={start} onTouchEnd={finish} onTouchCancel={()=>{touch.current=null}}>
    <div className="lookPhotos" ref={photos}>
      {looks.map((look,i)=><div className={"campaignFrame photo"+i} key={look.photo} aria-hidden={i!==index}>
        <div className="window"><div className="lookCanvas"><img src={look.photo} alt={products[look.item].name+" styled in Cebu"} draggable="false"/></div></div>
      </div>)}
    </div>
    <div className="copy">
      <small><i/> New arrivals &nbsp; / &nbsp; Cebu, PH</small>
      <h1 key={index} aria-live="polite">{look.title.map(t=><span key={t}><b>{t}</b></span>)}</h1>
      <button className="cta" onClick={()=>shop()}>Shop new arrivals <ArrowUpRight/></button>
    </div>
    <div className={"markers photo"+index}><div className="window"><div className="lookCanvas">
      {pins[index].map(([id,x,y])=>{
        const item=products[id]
        return <button key={id} className="pin" style={{left:x+"%",top:y+"%"}}
          aria-label={"Shop "+item.name+", "+price(item.price)} aria-haspopup="dialog"
          onClick={e=>open({p:item,anchor:e.currentTarget})}>
          <Plus size={22} strokeWidth={3}/>
          <span>{item.name} <b>{price(item.price)}</b></span>
        </button>
      })}
    </div></div></div>
    <div className="arrows">
        <span>0{index+1} &nbsp; / &nbsp; 0{looks.length}</span>
        <button aria-label="Previous look" onClick={()=>move(-1)}><ArrowLeft/></button>
        <button aria-label="Next look" onClick={()=>move(1)}><ArrowRight/></button>
    </div>
  </section>
}
