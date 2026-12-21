export const COD_LIMIT=10000

export const PH_REGIONS=[
  {
    id:"metro-cebu",
    label:"Metro Cebu",
    cities:["Cebu City","Mandaue City","Lapu-Lapu City","Consolacion","Talisay City","Liloan","Minglanilla","Cordova","Compostela"]
  },
  {
    id:"cebu-prov",
    label:"Cebu Province (Outside Metro)",
    cities:["Carcar City","Danao City","Toledo City","City of Naga","Bogo City","Balamban","Moalboal","Oslob","Other Cebu Municipality"]
  },
  {
    id:"visayas",
    label:"Other Visayas",
    cities:["Iloilo City","Bacolod City","Tagbilaran (Bohol)","Dumaguete City","Tacloban City","Ormoc City","Roxas City","Other Visayas City"]
  },
  {
    id:"metro-manila",
    label:"Metro Manila (NCR)",
    cities:["Quezon City","Makati","Taguig (BGC)","Manila","Pasig","Mandaluyong","Parañaque","Pasay","Las Piñas","Muntinlupa","Caloocan","Marikina"]
  },
  {
    id:"luzon",
    label:"Luzon (Outside NCR)",
    cities:["Cavite","Laguna","Batangas","Rizal","Bulacan","Pampanga","Baguio City","Naga / Bicol","Pangasinan","Other Luzon City"]
  },
  {
    id:"mindanao",
    label:"Mindanao",
    cities:["Davao City","Cagayan de Oro","General Santos","Zamboanga City","Butuan City","Iligan City","Surigao City","Other Mindanao City"]
  }
]

export const PICKUP_BRANCHES=[
  {
    id:"consolacion",
    name:"Graphic Tees — Consolacion",
    address:"Consolacion, Cebu",
    hours:"Daily 10:00 AM – 8:00 PM",
    eta:"Ready for pickup in 2–4 hours"
  },
  {
    id:"opon",
    name:"Graphic Tees — Opon Merkado",
    address:"Opon Merkado, Lapu-Lapu City, Cebu",
    hours:"Daily 9:00 AM – 7:00 PM",
    eta:"Ready for pickup in 2–4 hours"
  }
]

const CARRIER_META={
  lalamove:{
    id:"lalamove",
    name:"Lalamove",
    service:"Same-Day Motorcycle",
    badge:"Same-Day",
    cod:false,
    note:"Direct rider dispatch from Cebu store (prepaid only)",
    trackPrefix:"LLM-CEB-",
    trackUrl:code=>"https://www.lalamove.com/en-ph/?ref="+encodeURIComponent(code)
  },
  jnt:{
    id:"jnt",
    name:"J&T Express",
    service:"Standard Door-to-Door",
    badge:"Popular",
    cod:true,
    note:"Nationwide parcel delivery with SMS updates",
    trackPrefix:"78",
    trackUrl:code=>"https://www.jtexpress.ph/trajectoryQuery?waybillNo="+encodeURIComponent(code)
  },
  flash:{
    id:"flash",
    name:"Flash Express",
    service:"Economy Door-to-Door",
    badge:"Lowest rate",
    cod:true,
    note:"Budget-friendly parcel delivery",
    trackPrefix:"P0",
    trackUrl:code=>"https://www.flashexpress.ph/fle/tracking?se="+encodeURIComponent(code)
  },
  lbc:{
    id:"lbc",
    name:"LBC Express",
    service:"Air Cargo / Door-to-Door",
    badge:"Express",
    cod:true,
    note:"Fast air-freight coverage across the Philippines",
    trackPrefix:"17",
    trackUrl:code=>"https://www.lbcexpress.com/track/?tracking_no="+encodeURIComponent(code)
  }
}

const REGION_QUOTES={
  "metro-cebu":[
    {id:"lalamove",fee:110,eta:"Today, 1–3 hrs"},
    {id:"jnt",fee:65,eta:"1–2 business days"},
    {id:"flash",fee:55,eta:"1–2 business days"}
  ],
  "cebu-prov":[
    {id:"jnt",fee:85,eta:"2–3 business days"},
    {id:"flash",fee:75,eta:"2–4 business days"},
    {id:"lbc",fee:145,eta:"2–3 business days"}
  ],
  "visayas":[
    {id:"jnt",fee:115,eta:"3–5 business days"},
    {id:"flash",fee:105,eta:"3–5 business days"},
    {id:"lbc",fee:175,eta:"2–4 business days"}
  ],
  "metro-manila":[
    {id:"jnt",fee:135,eta:"3–5 business days"},
    {id:"flash",fee:125,eta:"3–6 business days"},
    {id:"lbc",fee:195,eta:"2–4 business days"}
  ],
  "luzon":[
    {id:"jnt",fee:155,eta:"4–7 business days"},
    {id:"flash",fee:145,eta:"4–7 business days"},
    {id:"lbc",fee:215,eta:"3–5 business days"}
  ],
  "mindanao":[
    {id:"jnt",fee:155,eta:"4–7 business days"},
    {id:"flash",fee:145,eta:"4–7 business days"},
    {id:"lbc",fee:215,eta:"3–5 business days"}
  ]
}

export function getShippingQuotes(regionId="metro-cebu"){
  const list=REGION_QUOTES[regionId]||REGION_QUOTES["metro-cebu"]
  return list.map(q=>({...CARRIER_META[q.id],...q}))
}

export function getCodEligibility({fulfillment,courier,total}){
  if(fulfillment==="pickup"){
    return {allowed:false,reason:"COD is unavailable for Store Pickup. Please pay via GCash, QR Ph, or Card."}
  }
  if(courier && !courier.cod){
    return {allowed:false,reason:`${courier.name} requires prepaid payment (GCash, QR Ph, or Card).`}
  }
  if(total>COD_LIMIT){
    return {allowed:false,reason:`COD is available for orders up to ₱${COD_LIMIT.toLocaleString("en-PH")}.`}
  }
  return {allowed:true,reason:""}
}

export function bookShipment({fulfillment,courier,branchId}){
  const digits=String(Math.floor(1000000000+Math.random()*9000000000))
  if(fulfillment==="pickup"){
    const branch=PICKUP_BRANCHES.find(b=>b.id===branchId)||PICKUP_BRANCHES[0]
    return {
      fulfillment:"pickup",
      carrier:"Store Pickup",
      service:branch.name,
      branch,
      eta:branch.eta,
      fee:0,
      trackingCode:"PKP-"+digits.slice(0,6),
      trackingUrl:null
    }
  }
  const meta=CARRIER_META[courier.id]||CARRIER_META.jnt
  const trackingCode=meta.trackPrefix+digits.slice(0,10)
  return {
    fulfillment:"delivery",
    carrier:meta.name,
    service:meta.service,
    eta:courier.eta,
    fee:courier.fee,
    trackingCode,
    trackingUrl:meta.trackUrl(trackingCode)
  }
}
