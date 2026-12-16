export const products = [
  {name:"Wingstar Tee", price:599, photo:"/0.webp", category:"Tees"},
  {name:"GT Fitted Cap", price:399, photo:"/1.webp", category:"Caps",sizes:["7","7⅛","7¼","7⅜"]},
  {name:"Flame Mesh Shorts", price:499, photo:"/2.webp", category:"Shorts"},
  {name:"Speedway Tee", price:599, photo:"/3.webp", category:"Tees"},
  {name:"Loose Fit Jeans", price:899, photo:"/4.webp", category:"Jeans",sizes:["28","30","32","34"]},
  {name:"Low Top Sneakers", price:1299, photo:"/5.webp", category:"Shoes",sizes:["38","39","40","41","42"]},
  {name:"Washed Denim Shorts", price:549, photo:"/6.webp", category:"Shorts",sizes:["28","30","32","34"]},
  {name:"Flame Crop Tee", price:449, photo:"/7.webp", category:"Tees"},
  {name:"Lunar Eagle Tee", price:599, photo:"/8.webp", category:"Tees"},
  {name:"Utility Cargo Shorts", price:649, photo:"/9.webp", category:"Shorts"},
  {name:"Cherry Skate Lows", price:1399, photo:"/10.webp", category:"Shoes"},
  {name:"North Star Cap", price:379, photo:"/11.webp", category:"Caps"},
  {name:"Carpenter Jeans", price:999, photo:"/12.webp", category:"Jeans"},
  {name:"Butterfly Ink Tee", price:549, photo:"/13.webp", category:"Tees"},
  {name:"Trail Runners", price:1599, photo:"/14.webp", category:"Shoes"},
  {name:"Pinstripe Shorts", price:499, photo:"/15.webp", category:"Shorts"}
]
const variants = {
  1:[["Royal blue","#224399"],["Burgundy","#691927"]],
  4:[["Light wash","#93aec4"],["Washed black","#383638"]],
  5:[["White","#f8f8f6"],["Black","#151515"]],
  6:[["Washed black","#383638"],["Light wash","#93aec4"]]
}
for(const [id,colors] of Object.entries(variants)){
  Object.assign(products[id],{colors,alt:"/"+id+"-alt.webp"})
}
export const categories=["Tees","Jeans","Shorts","Caps","Shoes"]
export const looks = [
  {photo:"/hero.webp", title:["Street","Essentials"], item:0},
  {photo:"/look0.webp", title:["Full","Throttle"], item:3},
  {photo:"/look1.webp", title:["After","Hours"], item:2}
]

const descriptions=[
  "A winged star across the back of a washed black tee. Cut wide through the shoulders with a relaxed hem.",
  "A structured crown, embroidered GT monogram and a flat brim. This cap has a fitted back.",
  "Loose basketball shorts with a drawstring waist and contrasting flames along the hem.",
  "A vintage racing print on an ivory crewneck with dropped shoulders and a boxy cut.",
  "A roomy leg from hip to hem with a relaxed drape over sneakers.",
  "A low profile with layered panels, contrast laces and a cushioned collar.",
  "A wide knee-length cut with a washed finish and five-pocket styling.",
  "A cropped boxy tee with a red flame print and a straight hem.",
  "An oversized forest green tee with a faded eagle and moon print.",
  "A relaxed drawstring waist with two oversized flap pockets for everyday carry.",
  "A deep red skate shoe with contrast laces and a low white sole.",
  "A black curved brim with a small embroidered star and tonal stitching.",
  "Indigo denim with contrast stitching, a tool loop and a wide straight leg.",
  "A cobalt butterfly print on a loose lavender crewneck.",
  "Cream mesh with olive overlays and a sculpted sole.",
  "Navy pinstripes, a drawstring waist and contrasting double trim."
]
const standard={Caps:products[1].sizes,Shoes:products[5].sizes,Jeans:products[4].sizes}
products.forEach((p,i)=>{
  p.slug=p.name.toLowerCase().replaceAll(" ","-")
  p.description=descriptions[i]
  p.sizes??=standard[p.category]||["S","M","L","XL"]
  p.look=looks.find(l=>l.item===i)?.photo || (i===1?looks[0].photo:null)
  // Fictional inventory by color and size for the storefront demonstration.
  p.stock=Array.from({length:p.colors?.length||1},(_,c)=>
    p.sizes.map((_,j)=>(i*3+j*5+c*2+8)%12))
})
export function remaining(bag,p,color,size){
  const row=bag.find(r=>r.p===p && r.color===color && r.size===size)
  return p.stock[color][p.sizes.indexOf(size)]-(row?.qty||0)
}
