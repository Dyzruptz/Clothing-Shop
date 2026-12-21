import {bookShipment} from "./shipping"
import {photo} from "./Shop"

const ORDERS_KEY="gt.orders"

function readOrders(){
  try{
    const list=JSON.parse(localStorage.getItem(ORDERS_KEY)||"[]")
    return Array.isArray(list)?list:[]
  }catch{
    return []
  }
}

function writeOrders(list){
  try{localStorage.setItem(ORDERS_KEY,JSON.stringify(list))}catch{}
}

export function getOrdersForUser(email){
  const clean=String(email||"").trim().toLowerCase()
  return readOrders().filter(o=>o.userEmail===clean)
}

export function createOrder({user,bag,fulfillment,address,branchId,courier,paymentMethod,paymentLabel}){
  if(!user?.email)return {error:"Please log in before placing an order."}
  if(!bag.length)return {error:"Your bag is empty."}

  for(const row of bag){
    const sizeIdx=row.p.sizes.indexOf(row.size)
    const available=sizeIdx===-1?0:row.p.stock[row.color][sizeIdx]
    if(row.qty>available){
      return {error:`${row.p.name} (Size ${row.size}) has only ${available} left in stock.`}
    }
  }

  const subtotal=bag.reduce((sum,r)=>sum+r.qty*r.p.price,0)
  const shipment=bookShipment({fulfillment,courier,branchId})
  const total=subtotal+shipment.fee
  const now=new Date()
  const stamp=now.toISOString().slice(0,10).replaceAll("-","")
  const rand=Math.floor(1000+Math.random()*9000)

  const order={
    id:`GT-${stamp}-${rand}`,
    createdAt:now.toISOString(),
    userEmail:user.email,
    customerName:user.name,
    phone:address?.phone||user.phone||"",
    items:bag.map(r=>({
      slug:r.p.slug,
      name:r.p.name,
      color:r.p.colors?r.p.colors[r.color][0]:null,
      size:r.size,
      qty:r.qty,
      price:r.p.price,
      image:photo(r.p,r.color)
    })),
    subtotal,
    shippingFee:shipment.fee,
    total,
    shipment,
    address:fulfillment==="delivery"?address:null,
    paymentMethod,
    paymentLabel,
    status:paymentMethod==="cod"?"Confirmed (Pay on Delivery)":"Paid (Mockup)"
  }

  writeOrders([order,...readOrders()])
  return {order}
}
