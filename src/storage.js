import {products} from "./catalog"

const BAG_KEY="gt.bag"

export function loadBag(){
  try{
    const raw=JSON.parse(localStorage.getItem(BAG_KEY)||"[]")
    if(!Array.isArray(raw))return []
    const rows=[]
    for(const item of raw){
      if(!item||typeof item!=="object")continue
      const p=products.find(prod=>prod.slug===item.slug)
      if(!p)continue
      const color=Number.isInteger(item.color)&&item.color>=0&&item.color<(p.colors?.length||1)?item.color:0
      const sizeIdx=p.sizes.indexOf(item.size)
      if(sizeIdx===-1)continue
      const maxStock=p.stock[color][sizeIdx]
      if(maxStock<=0)continue
      const existing=rows.find(r=>r.p===p&&r.color===color&&r.size===item.size)
      const qty=Math.max(1,Math.min(maxStock,Math.floor(Number(item.qty)||1)))
      if(existing)existing.qty=Math.min(maxStock,existing.qty+qty)
      else rows.push({p,color,size:item.size,qty})
    }
    return rows
  }catch{
    return []
  }
}

export function saveBag(bag){
  try{
    const data=bag.map(({p,color,size,qty})=>({slug:p.slug,color,size,qty}))
    localStorage.setItem(BAG_KEY,JSON.stringify(data))
  }catch{}
}
