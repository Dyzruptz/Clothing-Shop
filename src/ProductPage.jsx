import React,{useState,useEffect,useRef} from "react"
import {ArrowLeft,ArrowRight,Heart,ShoppingBag,Ruler,ChevronDown} from "lucide-react"
import {Grid,photo,price,Swatches} from "./Shop"
import {products,remaining} from "./catalog"

// Prototype dimensions in cm. Replace these with the supplier's grading tables.
const guides={
  Tees:{labels:["Chest width","Length"],start:[50,67],step:[3,2],
    shape:"M45 19L70 9Q90 32 110 9L135 19L171 57L143 79L130 64V150H50V64L37 79L9 57Z",
    hint:"Measure a tee laid flat, from armpit to armpit and shoulder to hem."},
  Jeans:{labels:["Waist","Inseam"],start:[71,74],step:[5.1,1],
    shape:"M46 10H134L153 151H102L90 58L78 151H27Z",
    hint:"Double the waistband width. Measure the inner seam from crotch to hem."},
  Shorts:{labels:["Waist","Inseam"],start:[70,19],step:[5,1],
    shape:"M32 20H148L165 136H102L90 75L78 136H15Z",
    hint:"Measure around the relaxed waistband and along the inner leg seam."},
  Caps:{labels:["Head circumference"],start:[55.9],step:[1],
    shape:"M19 98Q20 32 86 30Q148 33 148 98L172 119Q143 134 103 115L19 110Z",
    hint:"Measure around your head just above your eyebrows and ears."},
  Shoes:{labels:["Foot length"],start:[24],step:[.7],
    shape:"M12 112L16 56Q39 73 57 41L104 79Q117 91 149 92Q170 96 170 117H12Z",
    hint:"Measure from heel to longest toe. Use the longer foot."}
}

function Guide({p,index,select}){
  const [inch,units]=useState(false)
  const guide=guides[p.category]
  const {sizes}=p
  const base=1
  function measure(i){
    const start=p.slug==="flame-crop-tee"?[46,42]:p.slug==="washed-denim-shorts"?[71,26]:guide.start
    return start.map((n,j)=>n+guide.step[j]*i)
  }
  const values=measure(index)
  const ref=measure(base)
  const sx=values[0]/ref[0],sy=values.length>1?values[1]/ref[1]:sx
  return <section className="fit" id="compare">
    <div className="fitTop"><strong>Compare sizes</strong>
      <button onClick={()=>units(!inch)} aria-label="Switch units"><b className={!inch?"chosen":""}>cm</b><b className={inch?"chosen":""}>in</b></button>
    </div>
    <div className="diagram">
      <svg viewBox="-14 -10 208 186" aria-hidden="true">
        <path d={guide.shape} fill="#c3ff3833" stroke="#c3ff38" strokeWidth="2" style={{transformOrigin:"90px 80px",transform:"scale("+sx+","+sy+")"}}/>
        <path d={guide.shape} stroke="white" strokeDasharray="4 4" fill="none" opacity=".7"/>
        <text key={index} x="90" y="91" fill="white" fontSize="30" fontWeight="800" textAnchor="middle">{sizes[index]}</text>
      </svg>
      <div>{values.map((v,j)=><div key={j}>{guide.labels[j]}<strong key={index+"-"+inch}>{Number((v/(inch?2.54:1)).toFixed(1))} {inch?"in":"cm"}</strong></div>)}</div>
    </div>
    <div className="legend">Dashed outline · Size {sizes[base]}</div>
    <input aria-label="Compare sizes" type="range" min="0" max={sizes.length-1} step="1" value={index}
      aria-valuetext={"Size "+sizes[index]} onChange={e=>select(Number(e.target.value))}/>
    <div className="ticks">{sizes.map((s,i)=><button key={s} aria-pressed={i===index} onClick={()=>select(i)}>{s}</button>)}</div>
    <p>{guide.hint}</p>
    <p>Illustrative measurements only.</p>
  </section>
}

function Gallery({p,color}){
  const [image,setImage]=useState(0)
  const pics=[{src:photo(p,color),label:"Product"},{src:photo(p,color),label:"Close-up",zoom:true}]
  if(p.look&&!color)pics.splice(1,0,{src:p.look,label:"On model"})
  const move=d=>setImage(i=>(i+d+pics.length)%pics.length)
  return <div className="galleryView">
    <div className="feature">
      <img key={image} className={pics[image].zoom?"zoomed":""} src={pics[image].src} alt={p.name+" · "+pics[image].label}/>
      <button aria-label="Previous image" onClick={()=>move(-1)}><ArrowLeft/></button>
      <button aria-label="Next image" onClick={()=>move(1)}><ArrowRight/></button>
    </div>
    <div className="thumbs">{pics.map((pic,i)=>
      <button key={pic.label} aria-label={pic.label} aria-pressed={i===image} onClick={()=>setImage(i)}>
        <img src={pic.src} className={pic.zoom?"zoomed":""} alt=""/>
      </button>)}</div>
  </div>
}

export default function ProductPage({route,bag,open,view,saved,save,addItem,shop}){
  const {p}=route
  const [color,setColor]=useState(route.color)
  const [selected,select]=useState(p.sizes.indexOf(route.size))
  const [show,toggle]=useState(()=>new URLSearchParams(location.search).has("guide"))
  const selection=useRef(null)
  useEffect(()=>{
    if(!show)return
    const box=selection.current.getBoundingClientRect()
    if(box.bottom>window.innerHeight || box.top<84){
      selection.current.scrollIntoView({block:"start"})
    }
  },[show])
  const size=p.sizes[selected]
  const left=remaining(bag,p,color,size)
  const liked=saved.includes(p.name)
  const related=products.filter(item=>item!==p).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,4)
  function choose(c){
    setColor(c)
    const url=new URL(location.href)
    url.searchParams.set("color",c)
    history.replaceState(history.state,"",url)
  }
  function compare(){
    toggle(!show)
  }
  return <div className="productPage">
    <div className="crumbs">
      <button onClick={()=>shop()}><ArrowLeft size={16}/> New arrivals</button> /
      <button onClick={()=>shop(p.category)}>{p.category}</button> / {p.name}
    </div>
    <div className="layout">
      <Gallery key={color} p={p} color={color}/>
      <div className="info">
        <small>Graphic Tees · {p.category}</small>
        <h1>{p.name}</h1>
        <strong className="price">{price(p.price)}</strong>
        <p>{p.description}</p>
        {p.colors && <div className="colors">Color · {p.colors[color][0]} <Swatches {...{p,color,choose}}/></div>}
        <div ref={selection} className="sizeSelection">
        <div className="sizeLine">Size {p.category==="Shoes"?"(EU)":p.category==="Jeans"||p.sizes[0]==="28"?"(waist in inches)":""}
          <button onClick={compare} aria-expanded={show} aria-controls="compare"><Ruler size={18}/> Size guide <ChevronDown size={15}/></button>
        </div>
        <div className="sizes">{p.sizes.map((s,i)=>
          <button key={s} className={remaining(bag,p,color,s)?"":"sold"} aria-pressed={i===selected}
            aria-label={"Size "+s+(remaining(bag,p,color,s)?"":" unavailable")} onClick={()=>select(i)}>{s}</button>)}</div>
        {show && <Guide p={p} index={selected<0?1:selected} select={select}/>}
        <div className="stock" role="status">{!size?"Select a size to check availability":left?left+" available in size "+size:"Size "+size+" unavailable"} · Sample stock</div>
        <div className="buy">
          <button className="solid" disabled={!left} onClick={()=>addItem(p,color,size)}>Add to bag <ShoppingBag size={20}/></button>
          <button aria-label="Save product" aria-pressed={liked} onClick={()=>save(p.name)}><Heart fill={liked?"currentColor":"none"}/></button>
        </div>
        </div>
      </div>
    </div>
    <section className="related"><h2>You may also like</h2><Grid items={related} {...{open,saved,save,view}}/></section>
  </div>
}
