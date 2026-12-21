import React, {useState, useEffect, useRef} from "react"
import {ArrowLeft, ArrowUpRight, Truck, Store, CreditCard, QrCode, Smartphone, Banknote, Check, ShieldCheck, ExternalLink, Lock, Clock} from "lucide-react"
import {PH_REGIONS, PICKUP_BRANCHES, getShippingQuotes, getCodEligibility} from "./shipping"
import {createOrder} from "./orders"
import {saveProfile} from "./auth"
import {price, photo} from "./Shop"

function MockQrSvg({seed}){
  // Deterministic visual QR matrix for mockup display
  const size=21
  let h=2166136261
  for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619)
  const cells=[]
  const isFinder=(r,c)=>{
    const tl=r<7&&c<7
    const tr=r<7&&c>=size-7
    const bl=r>=size-7&&c<7
    return tl||tr||bl
  }
  const inCenter=(r,c)=>r>=8&&r<=12&&c>=8&&c<=12
  for(let r=0;r<size;r++){
    for(let c=0;c<size;c++){
      if(isFinder(r,c)||inCenter(r,c))continue
      h=Math.imul(h^(r*31+c*17),16777619)
      if((h>>>0)%2===0)cells.push(<rect key={r+"-"+c} x={c+1} y={r+1} width="1" height="1" fill="#101010"/>)
    }
  }
  const finder=(x,y)=><g key={x+"-"+y}>
    <rect x={x} y={y} width="7" height="7" rx="1" fill="#101010"/>
    <rect x={x+1} y={y+1} width="5" height="5" fill="white"/>
    <rect x={x+2} y={y+2} width="3" height="3" fill="#101010"/>
  </g>
  return <svg className="qrSvg" viewBox="0 0 23 23" role="img" aria-label="Dynamic QR Ph code">
    <rect width="23" height="23" fill="white"/>
    {finder(1,1)}
    {finder(15,1)}
    {finder(1,15)}
    {cells}
    <rect x="9" y="9" width="5" height="5" rx="1" fill="#101010"/>
    <text x="11.5" y="12.2" textAnchor="middle" fill="#c3ff38" fontSize="2.3" fontWeight="900" fontFamily="sans-serif">QR</text>
  </svg>
}

function formatCard(v){
  return v.replace(/\D/g,"").slice(0,16).replace(/(\d{4})(?=\d)/g,"$1 ")
}

function formatExpiry(v){
  const d=v.replace(/\D/g,"").slice(0,4)
  return d.length>2?d.slice(0,2)+"/"+d.slice(2):d
}

const PAYMENT_OPTIONS=[
  {id:"gcash",label:"GCash",sub:"Instant e-wallet payment",Icon:Smartphone},
  {id:"qrph",label:"QR Ph",sub:"Scan with GCash, Maya, BPI, BDO, UnionBank & more",Icon:QrCode},
  {id:"card",label:"Credit / Debit Card",sub:"Visa, Mastercard",Icon:CreditCard},
  {id:"cod",label:"Cash on Delivery (COD)",sub:"Pay the courier upon arrival",Icon:Banknote}
]

export default function CheckoutPage({user,setUser,bag,onOrderPlaced,onBack,openAccount}){
  const savedAddr=user?.address||{}
  const [fulfillment,setFulfillment]=useState(savedAddr.fulfillment||"delivery")
  const [fullName,setFullName]=useState(savedAddr.fullName||user?.name||"")
  const [phone,setPhone]=useState(savedAddr.phone||user?.phone||"+63 ")
  const [region,setRegion]=useState(savedAddr.region||"metro-cebu")
  const [city,setCity]=useState(savedAddr.city||PH_REGIONS[0].cities[0])
  const [barangay,setBarangay]=useState(savedAddr.barangay||"")
  const [street,setStreet]=useState(savedAddr.street||"")
  const [landmark,setLandmark]=useState(savedAddr.landmark||"")
  const [branchId,setBranchId]=useState(savedAddr.branchId||PICKUP_BRANCHES[0].id)

  const quotes=getShippingQuotes(region)
  const [courierId,setCourierId]=useState(quotes[0].id)
  const courier=quotes.find(q=>q.id===courierId)||quotes[0]

  const subtotal=bag.reduce((sum,r)=>sum+r.qty*r.p.price,0)
  const shippingFee=fulfillment==="pickup"?0:courier.fee
  const total=subtotal+shippingFee

  const codCheck=getCodEligibility({fulfillment,courier,total})
  const [paymentMethod,setPaymentMethod]=useState("gcash")
  const [gcashPhone,setGcashPhone]=useState(savedAddr.phone||user?.phone||"+63 ")
  const [cardNumber,setCardNumber]=useState("")
  const [cardExpiry,setCardExpiry]=useState("")
  const [cardCvc,setCardCvc]=useState("")
  const [error,setError]=useState("")
  const [payModal,setPayModal]=useState(null) // "qrph" | "gcash" | null
  const [qrSeconds,setQrSeconds]=useState(900)
  const [confirmed,setConfirmed]=useState(null)
  const payDialog=useRef()

  const regionObj=PH_REGIONS.find(r=>r.id===region)||PH_REGIONS[0]

  // Keep city synced when region changes
  useEffect(()=>{
    if(!regionObj.cities.includes(city))setCity(regionObj.cities[0])
  },[region])

  // Keep courier valid when region changes
  useEffect(()=>{
    if(!quotes.some(q=>q.id===courierId))setCourierId(quotes[0].id)
  },[region])

  // Auto-switch away from COD if it becomes ineligible
  useEffect(()=>{
    if(paymentMethod==="cod" && !codCheck.allowed){
      setPaymentMethod("gcash")
    }
  },[codCheck.allowed,paymentMethod])

  // QR countdown timer
  useEffect(()=>{
    if(payModal!=="qrph")return
    setQrSeconds(900)
    const id=setInterval(()=>setQrSeconds(s=>s>0?s-1:0),1000)
    return ()=>clearInterval(id)
  },[payModal])

  // Manage payment modal dialog
  useEffect(()=>{
    const d=payDialog.current
    if(!d)return
    if(payModal && !d.open)d.showModal()
    else if(!payModal && d.open)d.close()
  },[payModal])

  function validateForm(){
    if(fullName.trim().length<2)return "Please enter the recipient's full name."
    const digits=phone.replace(/\D/g,"")
    if(digits.length<10)return "Please enter a valid Philippine mobile number (+63 9XX XXX XXXX)."
    if(fulfillment==="delivery"){
      if(!barangay.trim())return "Please enter your barangay."
      if(street.trim().length<4)return "Please enter your house/unit number and street."
    }
    if(paymentMethod==="gcash"){
      if(gcashPhone.replace(/\D/g,"").length<10)return "Please enter a valid GCash mobile number."
    }
    if(paymentMethod==="card"){
      if(cardNumber.replace(/\D/g,"").length<15)return "Please enter a valid 16-digit card number."
      if(!/^\d{2}\/\d{2}$/.test(cardExpiry))return "Please enter card expiry as MM/YY."
      if(cardCvc.replace(/\D/g,"").length<3)return "Please enter a valid 3 or 4 digit CVC."
    }
    if(paymentMethod==="cod" && !codCheck.allowed){
      return codCheck.reason
    }
    return ""
  }

  function finalizeOrder(){
    const labelMap={
      gcash:"GCash",
      qrph:"QR Ph",
      card:`Card •••• ${cardNumber.replace(/\D/g,"").slice(-4)||"0000"}`,
      cod:"Cash on Delivery"
    }
    const addrPayload={
      fulfillment,fullName:fullName.trim(),phone:phone.trim(),
      region,regionLabel:regionObj.label,city,barangay:barangay.trim(),
      street:street.trim(),landmark:landmark.trim(),branchId
    }
    const res=createOrder({
      user,
      bag,
      fulfillment,
      address:addrPayload,
      branchId,
      courier,
      paymentMethod,
      paymentLabel:labelMap[paymentMethod]
    })
    if(res.error){
      setPayModal(null)
      setError(res.error)
      return
    }
    const updatedUser=saveProfile(user.email,{phone:phone.trim(),address:addrPayload})
    if(updatedUser)setUser(updatedUser)
    setPayModal(null)
    setConfirmed(res.order)
    onOrderPlaced(res.order)
    window.scrollTo({top:0,behavior:"smooth"})
  }

  function handleSubmit(e){
    e.preventDefault()
    setError("")
    const err=validateForm()
    if(err){
      setError(err)
      return
    }
    if(paymentMethod==="qrph"||paymentMethod==="gcash"){
      setPayModal(paymentMethod)
      return
    }
    finalizeOrder()
  }

  if(confirmed){
    return <section className="checkoutPage">
      <div className="confirmBox">
        <div className="confirmIcon"><Check size={32}/></div>
        <small>Order confirmed</small>
        <h1>Thank you, {confirmed.customerName.split(" ")[0]}!</h1>
        <p className="confirmLead">
          Order <strong>{confirmed.id}</strong> has been placed. This is a frontend mockup — no real charge or courier dispatch was made.
        </p>

        <div className="confirmGrid">
          <div className="confirmCard">
            <h3>Shipping & Tracking</h3>
            <p><strong>{confirmed.shipment.carrier}</strong> — {confirmed.shipment.service}</p>
            <p>Estimated: {confirmed.shipment.eta}</p>
            <p className="trackRow">
              Tracking: <code>{confirmed.shipment.trackingCode}</code>
              {confirmed.shipment.trackingUrl && <a href={confirmed.shipment.trackingUrl} target="_blank" rel="noreferrer">
                Track parcel <ExternalLink size={14}/>
              </a>}
            </p>
            {confirmed.address ? <p className="addrMuted">
              {confirmed.address.street}, Brgy. {confirmed.address.barangay}, {confirmed.address.city}, {confirmed.address.regionLabel}
              {confirmed.address.landmark?` (Landmark: ${confirmed.address.landmark})`:""}
            </p> : <p className="addrMuted">
              Pickup at {confirmed.shipment.branch.address} ({confirmed.shipment.branch.hours})
            </p>}
          </div>

          <div className="confirmCard">
            <h3>Payment</h3>
            <p><strong>{confirmed.paymentLabel}</strong></p>
            <p>{confirmed.status}</p>
            <p className="confirmTotal">Total: <strong>{price(confirmed.total)}</strong></p>
          </div>
        </div>

        <div className="confirmItems">
          <h3>Items ({confirmed.items.reduce((n,i)=>n+i.qty,0)})</h3>
          {confirmed.items.map((item,idx)=><div className="summaryRow" key={item.slug+item.size+idx}>
            <img src={item.image} alt=""/>
            <div>
              <strong>{item.name}</strong>
              <span>{item.color?item.color+" · ":""}Size {item.size} × {item.qty}</span>
            </div>
            <b>{price(item.price*item.qty)}</b>
          </div>)}
        </div>

        <div className="confirmActions">
          <button className="solid" onClick={onBack}>Continue shopping <ArrowUpRight/></button>
          <button className="outlineBtn" onClick={openAccount}>View order history</button>
        </div>
      </div>
    </section>
  }

  const ctaLabel=paymentMethod==="qrph"
    ? `Generate QR Ph · ${price(total)}`
    : paymentMethod==="gcash"
    ? `Pay with GCash · ${price(total)}`
    : paymentMethod==="card"
    ? `Pay ${price(total)}`
    : `Place COD order · ${price(total)}`

  const mins=String(Math.floor(qrSeconds/60)).padStart(2,"0")
  const secs=String(qrSeconds%60).padStart(2,"0")

  return <section className="checkoutPage">
    <div className="checkoutTop">
      <button className="backLink" type="button" onClick={onBack}><ArrowLeft size={17}/> Back to shop</button>
      <div className="signedPill"><Lock size={14}/> Signed in as <strong>{user.name}</strong> ({user.email})</div>
    </div>

    <h1 className="checkoutTitle">Checkout</h1>

    <form className="checkoutLayout" onSubmit={handleSubmit} noValidate>
      <div className="checkoutMain">
        {/* 1. Contact */}
        <fieldset className="chkSection">
          <legend>1. Contact details</legend>
          <div className="fieldGrid">
            <label>
              <span>Full name</span>
              <input type="text" autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} required/>
            </label>
            <label>
              <span>Mobile number (for courier SMS)</span>
              <input type="tel" autoComplete="tel" placeholder="+63 917 123 4567" value={phone} onChange={e=>{
                setPhone(e.target.value)
                if(!gcashPhone||gcashPhone===phone)setGcashPhone(e.target.value)
              }} required/>
            </label>
          </div>
        </fieldset>

        {/* 2. Fulfillment */}
        <fieldset className="chkSection">
          <legend>2. Delivery or Store Pickup</legend>
          <div className="optionGrid two">
            <button type="button" className="choiceCard" aria-pressed={fulfillment==="delivery"} onClick={()=>setFulfillment("delivery")}>
              <Truck size={20}/>
              <div>
                <strong>Deliver to address</strong>
                <span>Lalamove, J&amp;T, Flash, LBC</span>
              </div>
            </button>
            <button type="button" className="choiceCard" aria-pressed={fulfillment==="pickup"} onClick={()=>setFulfillment("pickup")}>
              <Store size={20}/>
              <div>
                <strong>Cebu Store Pickup</strong>
                <span>Free · Ready in 2–4 hrs</span>
              </div>
            </button>
          </div>

          {fulfillment==="pickup" ? <div className="branchList">
            {PICKUP_BRANCHES.map(b=><button type="button" key={b.id} className="courierCard"
              aria-pressed={branchId===b.id} onClick={()=>setBranchId(b.id)}>
              <div>
                <strong>{b.name}</strong>
                <span>{b.address} · {b.hours}</span>
                <small className="etaTag">{b.eta}</small>
              </div>
              <b className="feeTag">FREE</b>
            </button>)}
          </div> : <>
            <div className="fieldGrid">
              <label>
                <span>Region / Province</span>
                <select value={region} onChange={e=>setRegion(e.target.value)}>
                  {PH_REGIONS.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
              </label>
              <label>
                <span>City / Municipality</span>
                <select value={city} onChange={e=>setCity(e.target.value)}>
                  {regionObj.cities.map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label>
                <span>Barangay</span>
                <input type="text" placeholder="e.g. Lahug, Banilad, Poblacion" value={barangay} onChange={e=>setBarangay(e.target.value)} required/>
              </label>
              <label>
                <span>House / Unit No., Street, Subdivision</span>
                <input type="text" autoComplete="street-address" placeholder="e.g. 123 Gorordo Ave, Bldg B" value={street} onChange={e=>setStreet(e.target.value)} required/>
              </label>
            </div>
            <label className="fullField">
              <span>Nearby landmark (optional — helps PH couriers find you faster)</span>
              <input type="text" placeholder="e.g. Near blue gate / beside 7-Eleven" value={landmark} onChange={e=>setLandmark(e.target.value)}/>
            </label>

            {/* 3. Local Shipping Couriers */}
            <div className="subBlock">
              <h3>Choose local shipping courier</h3>
              <div className="courierList">
                {quotes.map(q=><button type="button" key={q.id} className="courierCard"
                  aria-pressed={courier.id===q.id} onClick={()=>setCourierId(q.id)}>
                  <div>
                    <div className="courierTitle">
                      <strong>{q.name}</strong>
                      <em className="pill">{q.badge}</em>
                      {q.cod ? <em className="pill subtle">COD</em> : <em className="pill subtle">Prepaid</em>}
                    </div>
                    <span>{q.service} · {q.note}</span>
                    <small className="etaTag">Est. {q.eta}</small>
                  </div>
                  <b className="feeTag">{price(q.fee)}</b>
                </button>)}
              </div>
            </div>
          </>}
        </fieldset>

        {/* 4. Payment */}
        <fieldset className="chkSection">
          <legend>3. Payment method</legend>
          <div className="payList">
            {PAYMENT_OPTIONS.map(({id,label,sub,Icon})=>{
              const disabled=id==="cod" && !codCheck.allowed
              const active=paymentMethod===id
              return <div key={id} className={"payOption"+(active?" active":"")+(disabled?" disabled":"")}>
                <button type="button" className="payHeader" disabled={disabled} aria-pressed={active} onClick={()=>setPaymentMethod(id)}>
                  <Icon size={20}/>
                  <div>
                    <strong>{label}</strong>
                    <span>{disabled?codCheck.reason:sub}</span>
                  </div>
                  <i className="radioDot" aria-hidden="true"/>
                </button>

                {active && id==="gcash" && <div className="payBody">
                  <label>
                    <span>GCash mobile number</span>
                    <input type="tel" placeholder="+63 917 123 4567" value={gcashPhone} onChange={e=>setGcashPhone(e.target.value)}/>
                  </label>
                  <p className="payHint">You'll review and confirm your GCash payment before your order is finalized.</p>
                </div>}

                {active && id==="qrph" && <div className="payBody">
                  <p className="payHint">
                    A dynamic <strong>QR Ph</strong> code with the exact total (<strong>{price(total)}</strong>) will appear when you continue. Scan with GCash, Maya, BPI, BDO, UnionBank, or any QR Ph-enabled bank app.
                  </p>
                </div>}

                {active && id==="card" && <div className="payBody">
                  <label>
                    <span>Card number</span>
                    <input type="text" inputMode="numeric" autoComplete="cc-number" placeholder="4532 0123 4567 8901"
                      value={cardNumber} onChange={e=>setCardNumber(formatCard(e.target.value))}/>
                  </label>
                  <div className="fieldGrid">
                    <label>
                      <span>Expiry (MM/YY)</span>
                      <input type="text" inputMode="numeric" autoComplete="cc-exp" placeholder="08/28"
                        value={cardExpiry} onChange={e=>setCardExpiry(formatExpiry(e.target.value))}/>
                    </label>
                    <label>
                      <span>CVC</span>
                      <input type="text" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4}
                        value={cardCvc} onChange={e=>setCardCvc(e.target.value.replace(/\D/g,"").slice(0,4))}/>
                    </label>
                  </div>
                </div>}

                {active && id==="cod" && <div className="payBody">
                  <p className="payHint">Prepare exact cash of <strong>{price(total)}</strong> upon delivery by {courier.name}.</p>
                </div>}
              </div>
            })}
          </div>
        </fieldset>

        {error && <p className="formError" role="alert">{error}</p>}
      </div>

      {/* Right Column: Sticky Summary */}
      <aside className="checkoutSummary">
        <h2>Order summary</h2>
        <div className="summaryItems">
          {bag.map(r=><div className="summaryRow" key={r.p.slug+r.size+r.color}>
            <img src={photo(r.p,r.color)} alt=""/>
            <div>
              <strong>{r.p.name}</strong>
              <span>{r.p.colors?r.p.colors[r.color][0]+" · ":""}Size {r.size} × {r.qty}</span>
            </div>
            <b>{price(r.p.price*r.qty)}</b>
          </div>)}
        </div>

        <div className="summaryTotals">
          <div><span>Subtotal</span><span>{price(subtotal)}</span></div>
          <div>
            <span>{fulfillment==="pickup"?"Store pickup":courier.name}</span>
            <span>{shippingFee===0?"FREE":price(shippingFee)}</span>
          </div>
          <div className="grandTotal"><strong>Total</strong><strong>{price(total)}</strong></div>
        </div>

        <button className="solid paySubmit" type="submit">{ctaLabel} <ArrowUpRight/></button>
        <p className="secureNote"><ShieldCheck size={15}/> Frontend mockup — no real payment is processed.</p>
      </aside>
    </form>

    {/* QR Ph / GCash Verification Modal */}
    <dialog className="payModal" ref={payDialog} onCancel={()=>setPayModal(null)}
      onClick={e=>{if(e.target===payDialog.current)setPayModal(null)}}>
      {payModal==="qrph" && <div className="payModalBox">
        <div className="qrBadge">QR Ph · National Standard</div>
        <h2>Scan to pay {price(total)}</h2>
        <p>Open GCash, Maya, BPI, BDO, UnionBank, or any QR Ph app and scan this dynamic code.</p>
        <MockQrSvg seed={user.email+total+bag.length}/>
        <div className="qrTimer"><Clock size={15}/> Valid for {mins}:{secs}</div>
        <button type="button" className="solid" onClick={finalizeOrder}>Simulate payment received <Check/></button>
        <button type="button" className="outlineBtn" onClick={()=>setPayModal(null)}>Cancel</button>
      </div>}

      {payModal==="gcash" && <div className="payModalBox">
        <div className="gcashBadge">GCash Express Checkout (Mockup)</div>
        <h2>Authorize {price(total)}</h2>
        <p>Merchant: <strong>Graphic Tees Cebu</strong></p>
        <p>GCash Account: <strong>{gcashPhone}</strong></p>
        <button type="button" className="solid" onClick={finalizeOrder}>Confirm GCash payment <Check/></button>
        <button type="button" className="outlineBtn" onClick={()=>setPayModal(null)}>Cancel</button>
      </div>}
    </dialog>
  </section>
}
