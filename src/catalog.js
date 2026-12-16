export const products = [
  {name:"Wingstar Tee", price:599, photo:"/0.webp", category:"Tees"},
  {name:"GT Fitted Cap", price:399, photo:"/1.webp", category:"Caps",sizes:["7","7⅛","7¼","7⅜"]},
  {name:"Flame Mesh Shorts", price:499, photo:"/2.webp", category:"Shorts"},
  {name:"Speedway Tee", price:599, photo:"/3.webp", category:"Tees"},
  {name:"Loose Fit Jeans", price:899, photo:"/4.webp", category:"Jeans",sizes:["28","30","32","34"]},
  {name:"Low Top Sneakers", price:1299, photo:"/5.webp", category:"Shoes",sizes:["38","39","40","41","42"]},
  {name:"Washed Denim Shorts", price:549, photo:"/6.webp", category:"Shorts",sizes:["28","30","32","34"]},
  {name:"Flame Crop Tee", price:449, photo:"/7.webp", category:"Tees"}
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
