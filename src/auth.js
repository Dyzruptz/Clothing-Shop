const USERS_KEY="gt.users"
const SESSION_KEY="gt.session"

function readUsers(){
  try{
    const list=JSON.parse(localStorage.getItem(USERS_KEY)||"[]")
    return Array.isArray(list)?list:[]
  }catch{
    return []
  }
}

function writeUsers(users){
  try{localStorage.setItem(USERS_KEY,JSON.stringify(users))}catch{}
}

function sanitizeUser(u){
  if(!u)return null
  return {
    id:u.id,
    name:u.name,
    email:u.email,
    phone:u.phone||"",
    address:u.address||null
  }
}

function normalizeEmail(email){
  return String(email||"").trim().toLowerCase()
}

export function getSession(){
  try{
    const raw=JSON.parse(localStorage.getItem(SESSION_KEY)||"null")
    if(!raw?.email)return null
    const fresh=readUsers().find(u=>u.email===normalizeEmail(raw.email))
    return sanitizeUser(fresh||raw)
  }catch{
    return null
  }
}

export function register({name,email,phone="",password}){
  const cleanName=String(name||"").trim()
  const cleanEmail=normalizeEmail(email)
  const cleanPhone=String(phone||"").trim()
  const cleanPass=String(password||"")

  if(cleanName.length<2)return {error:"Please enter your full name."}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))return {error:"Please enter a valid email address."}
  if(cleanPass.length<6)return {error:"Password must be at least 6 characters."}

  const users=readUsers()
  if(users.some(u=>u.email===cleanEmail)){
    return {error:"An account with this email already exists. Try logging in instead."}
  }

  const record={
    id:"usr_"+Date.now().toString(36),
    name:cleanName,
    email:cleanEmail,
    phone:cleanPhone,
    password:cleanPass,
    address:null,
    createdAt:new Date().toISOString()
  }
  writeUsers([...users,record])
  const user=sanitizeUser(record)
  try{localStorage.setItem(SESSION_KEY,JSON.stringify(user))}catch{}
  return {user}
}

export function login({email,password}){
  const cleanEmail=normalizeEmail(email)
  const cleanPass=String(password||"")

  if(!cleanEmail||!cleanPass)return {error:"Please enter your email and password."}

  const users=readUsers()
  const found=users.find(u=>u.email===cleanEmail)
  if(!found||found.password!==cleanPass){
    return {error:"Invalid email or password."}
  }

  const user=sanitizeUser(found)
  try{localStorage.setItem(SESSION_KEY,JSON.stringify(user))}catch{}
  return {user}
}

export function logout(){
  try{localStorage.removeItem(SESSION_KEY)}catch{}
}

export function saveProfile(email,partial){
  const cleanEmail=normalizeEmail(email)
  const users=readUsers()
  let updated=null
  const next=users.map(u=>{
    if(u.email!==cleanEmail)return u
    updated={...u,...partial}
    return updated
  })
  if(!updated)return getSession()
  writeUsers(next)
  const user=sanitizeUser(updated)
  try{localStorage.setItem(SESSION_KEY,JSON.stringify(user))}catch{}
  return user
}
