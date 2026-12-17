import React, {useRef, useLayoutEffect, useState} from "react"
import {X, Eye, EyeOff, ArrowUpRight, Package, LogOut, ExternalLink, Lock} from "lucide-react"
import {login, register} from "./auth"
import {getOrdersForUser} from "./orders"
import {price} from "./Shop"

export default function AuthPanel({user,pendingCheckout,onAuthSuccess,onLogout,close,shop}){
  const dialog=useRef()
  const [mode,setMode]=useState("login")
  const [name,setName]=useState("")
  const [email,setEmail]=useState("")
  const [phone,setPhone]=useState("")
  const [password,setPassword]=useState("")
  const [showPass,setShowPass]=useState(false)
  const [error,setError]=useState("")

  useLayoutEffect(()=>{
    const d=dialog.current
    const overflow=document.body.style.overflow
    d.showModal()
    document.body.style.overflow="hidden"
    return ()=>{
      d.close()
      document.body.style.overflow=overflow
    }
  },[])

  const orders=user?getOrdersForUser(user.email):[]

  function submit(e){
    e.preventDefault()
    setError("")
    const res=mode==="login"
      ? login({email,password})
      : register({name,email,phone,password})
    if(res.error){
      setError(res.error)
      return
    }
    onAuthSuccess(res.user)
  }

  return <dialog className="authDialog" ref={dialog} onCancel={close}
    aria-label={user?"Account":mode==="login"?"Log in":"Create account"}
    onClick={e=>{if(e.target===dialog.current)close()}}>
    <article>
      <div className="panelTop">
        {user?"Account":mode==="login"?"Log in":"Create account"}
        <button aria-label="Close" onClick={close}><X/></button>
      </div>

      {user ? <div className="accountView">
        <div className="accountCard">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
          {user.phone && <span>{user.phone}</span>}
        </div>

        <h3 className="accountSubhead">Order history ({orders.length})</h3>
        {!orders.length ? <div className="accountEmpty">
          <Package size={28}/>
          <p>You haven't placed an order yet.</p>
          <button className="solid" onClick={()=>{close();shop()}}>Shop collection <ArrowUpRight/></button>
        </div> : <div className="orderList">
          {orders.map(o=><div className="orderCard" key={o.id}>
            <div className="orderHead">
              <strong>{o.id}</strong>
              <span>{price(o.total)}</span>
            </div>
            <p className="orderMeta">
              {new Date(o.createdAt).toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"})}
              {" · "}{o.items.reduce((n,i)=>n+i.qty,0)} item{o.items.reduce((n,i)=>n+i.qty,0)>1?"s":""}
              {" · "}{o.paymentLabel}
            </p>
            <div className="orderShip">
              <span>{o.shipment.carrier} · <code>{o.shipment.trackingCode}</code></span>
              {o.shipment.trackingUrl && <a href={o.shipment.trackingUrl} target="_blank" rel="noreferrer">
                Track <ExternalLink size={13}/>
              </a>}
            </div>
            <div className="orderStatus">{o.status}</div>
          </div>)}
        </div>}

        <button className="outlineBtn" onClick={onLogout}><LogOut size={16}/> Sign out</button>
      </div> : <div className="authView">
        {pendingCheckout && <div className="gateBanner">
          <Lock size={17}/>
          <div>
            <strong>Log in to complete your checkout</strong>
            <span>Your bag is saved — you'll continue right after signing in.</span>
          </div>
        </div>}

        <div className="authTabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode==="login"} onClick={()=>{setMode("login");setError("")}}>Log in</button>
          <button type="button" role="tab" aria-selected={mode==="register"} onClick={()=>{setMode("register");setError("")}}>Create account</button>
        </div>

        <form className="authForm" onSubmit={submit} noValidate>
          {mode==="register" && <label>
            <span>Full name</span>
            <input type="text" autoComplete="name" placeholder="Juan Dela Cruz" value={name} onChange={e=>setName(e.target.value)} required/>
          </label>}

          <label>
            <span>Email</span>
            <input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} required/>
          </label>

          {mode==="register" && <label>
            <span>Mobile number (optional, for courier SMS)</span>
            <input type="tel" autoComplete="tel" placeholder="+63 917 123 4567" value={phone} onChange={e=>setPhone(e.target.value)}/>
          </label>}

          <label>
            <span>Password</span>
            <div className="passWrap">
              <input type={showPass?"text":"password"} autoComplete={mode==="login"?"current-password":"new-password"}
                placeholder={mode==="login"?"Enter password":"At least 6 characters"}
                value={password} onChange={e=>setPassword(e.target.value)} required/>
              <button type="button" className="passToggle" aria-label={showPass?"Hide password":"Show password"} onClick={()=>setShowPass(s=>!s)}>
                {showPass?<EyeOff size={18}/>:<Eye size={18}/>}
              </button>
            </div>
          </label>

          {error && <p className="formError" role="alert">{error}</p>}

          <button className="solid" type="submit">
            {mode==="login"
              ? (pendingCheckout?"Log in & continue to checkout":"Log in")
              : (pendingCheckout?"Create account & checkout":"Create account")}
            <ArrowUpRight/>
          </button>

          <p className="authNote">Local browser mockup — accounts are saved in this browser only.</p>
        </form>
      </div>}
    </article>
  </dialog>
}
