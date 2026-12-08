"use client";
import { FormEvent,useCallback,useEffect,useMemo,useRef,useState } from "react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
type Role="ADMIN"|"USER"; type User={id:number;email:string;role:Role;enabled:boolean;createdAt:string}; type Status="AVAILABLE"|"CHECKED_OUT"|"MAINTENANCE"|"RETIRED";
type Equipment={id:number;assetTag:string;name:string;categoryName:string;manufacturer:string;model:string;serialNumber:string;location:string;status:Status;conditionNotes:string};
const API=process.env.NEXT_PUBLIC_API_URL??"http://localhost:8080/api";
const emptyAsset={assetTag:"",name:"",categoryName:"Audio",manufacturer:"",model:"",serialNumber:"",location:"Main Campus",status:"AVAILABLE" as Status,conditionNotes:""};

export default function Home(){
 const [token,setToken]=useState<string|null>(null),[user,setUser]=useState<User|null>(null),[authReady,setAuthReady]=useState(false);
 const [login,setLogin]=useState({email:"",password:""}),[loginError,setLoginError]=useState("");
 const [items,setItems]=useState<Equipment[]>([]),[form,setForm]=useState(emptyAsset),[editingId,setEditingId]=useState<number|null>(null);
 const [users,setUsers]=useState<User[]>([]),[newUser,setNewUser]=useState({email:"",password:"",role:"USER" as Role});
 const [query,setQuery]=useState(""),[loading,setLoading]=useState(false),[message,setMessage]=useState("");
 const [scanning,setScanning]=useState(false),[scannerError,setScannerError]=useState(""),[manualCode,setManualCode]=useState("");
 const videoRef=useRef<HTMLVideoElement>(null),scannerControls=useRef<IScannerControls|null>(null); const admin=user?.role==="ADMIN";
 const api=useCallback(async(path:string,init:RequestInit={})=>{const headers=new Headers(init.headers);if(token)headers.set("Authorization",`Bearer ${token}`);const r=await fetch(`${API}${path}`,{...init,headers});if(r.status===401){localStorage.removeItem("scims_token");setToken(null);setUser(null);throw new Error("Your session expired. Please sign in again.");}return r},[token]);
 const load=useCallback(async()=>{if(!token)return;setLoading(true);try{const r=await api("/equipment");if(!r.ok)throw new Error("Could not load equipment");setItems(await r.json());setMessage("")}catch(e){setMessage(e instanceof Error?e.message:"Backend unavailable")}finally{setLoading(false)}},[api,token]);
 const loadUsers=useCallback(async()=>{if(!token||!admin)return;const r=await api("/users");if(r.ok)setUsers(await r.json())},[api,token,admin]);
 useEffect(()=>{const saved=localStorage.getItem("scims_token");if(saved)setToken(saved);else setAuthReady(true)},[]);
 useEffect(()=>{if(!token)return;void(async()=>{try{const r=await fetch(`${API}/auth/me`,{headers:{Authorization:`Bearer ${token}`}});if(!r.ok)throw new Error();setUser(await r.json())}catch{localStorage.removeItem("scims_token");setToken(null)}finally{setAuthReady(true)}})()},[token]);
 useEffect(()=>{if(user){void load();void loadUsers()}},[user,load,loadUsers]);
 useEffect(()=>{if(!scanning||!videoRef.current)return;setScannerError("");const reader=new BrowserQRCodeReader();let cancelled=false;void reader.decodeFromVideoDevice(undefined,videoRef.current,(result)=>{if(result&&!cancelled){selectCode(result.getText());scannerControls.current?.stop();setScanning(false)}}).then(c=>{if(cancelled)c.stop();else scannerControls.current=c}).catch(()=>setScannerError("Camera could not start. Allow camera access or enter the asset tag manually."));return()=>{cancelled=true;scannerControls.current?.stop();scannerControls.current=null}},[scanning]);
 async function signIn(e:FormEvent){e.preventDefault();setLoginError("");const r=await fetch(`${API}/auth/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(login)}),body=await r.json().catch(()=>({}));if(!r.ok){setLoginError(body.message??"Sign in failed");return}localStorage.setItem("scims_token",body.token);setToken(body.token);setUser(body.user)}
 function signOut(){localStorage.removeItem("scims_token");setToken(null);setUser(null);setItems([]);setUsers([])}
 const visible=useMemo(()=>items.filter(i=>`${i.assetTag} ${i.name} ${i.categoryName} ${i.location}`.toLowerCase().includes(query.toLowerCase())),[items,query]); const count=(s:Status)=>items.filter(i=>i.status===s).length;
 async function save(e: FormEvent): Promise<string | null> {
  e.preventDefault();
  const response = await api(`/equipment${editingId ? `/${editingId}` : ""}`, {
   method: editingId ? "PUT" : "POST",
   headers: { "Content-Type": "application/json" },
   body: JSON.stringify(form)
  });
  if (!response.ok) {
   const body = await response.json().catch(() => ({}));
   if (body?.message === "Asset tag already exists") return body.message;
   setMessage(body?.message ?? "Save failed");
   return null;
  }
  setMessage(editingId ? "Equipment updated." : "Equipment added.");
  setEditingId(null);
  setForm(emptyAsset);
  await load();
  return null;
 }
 function edit(i:Equipment){setEditingId(i.id);setForm({assetTag:i.assetTag,name:i.name,categoryName:i.categoryName,manufacturer:i.manufacturer??"",model:i.model??"",serialNumber:i.serialNumber??"",location:i.location??"",status:i.status,conditionNotes:i.conditionNotes??""});window.scrollTo({top:0,behavior:"smooth"})}
 async function transact(i:Equipment){const out=i.status==="AVAILABLE",person=out?window.prompt("Borrower name"):"Inventory desk";if(!person)return;const r=await api(`/transactions/${out?"check-out":"check-in"}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({equipmentId:i.id,personName:person,notes:"Recorded in inventory dashboard"})}),body=await r.json().catch(()=>({}));setMessage(r.ok?(out?"Equipment checked out.":"Equipment checked in."):(body.message??"Transaction failed."));await load()}
 async function createUser(e:FormEvent){e.preventDefault();const r=await api("/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(newUser)}),body=await r.json().catch(()=>({}));if(!r.ok){setMessage(body.message??"Could not create user");return}setNewUser({email:"",password:"",role:"USER"});setMessage(`Account created for ${body.email}.`);await loadUsers()}
 async function toggleUser(a:User){const r=await api(`/users/${a.id}/status`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:!a.enabled})}),body=await r.json().catch(()=>({}));if(!r.ok){setMessage(body.message??"Could not update account");return}await loadUsers()}
 function selectCode(raw:string){let code=raw.trim();try{const url=new URL(code);code=url.searchParams.get("assetTag")??url.pathname.split("/").filter(Boolean).pop()??code}catch{}const match=items.find(i=>i.assetTag.toLowerCase()===code.toLowerCase());setQuery(code);setMessage(match?`QR code matched ${match.name} (${match.assetTag}).`:`No equipment found for QR code ${code}.`);setManualCode("")}
 if(!authReady)return <main className="auth-shell"><p>Loading secure workspace…</p></main>;
 if(!user)return <main className="auth-shell"><form className="login-card" onSubmit={signIn}><p className="eyebrow">RCD Equipment Manager</p><h1>Welcome back</h1><p>Sign in with your church inventory account.</p><label>Email address<input type="email" autoComplete="username" required value={login.email} onChange={e=>setLogin({...login,email:e.target.value})}/></label><label>Password<input type="password" autoComplete="current-password" required value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/></label><button className="primary">Sign in</button>{loginError&&<p className="error" role="alert">{loginError}</p>}</form></main>;
 return <main><header className="hero"><div><p className="eyebrow">Restoration Church of Dallas (RCD)</p><h1>Audio &amp; Inventory</h1><p className="subtitle">Know what the church owns, where it is, and whether it is ready for service.</p></div><div className="account"><span>{admin?"Administrator":"Regular user"}</span><strong>{user.email}</strong><button onClick={signOut}>Sign out</button></div></header>
 <section className="metrics"><article><strong>{items.length}</strong><span>Total assets</span></article><article><strong>{count("AVAILABLE")}</strong><span>Available</span></article><article><strong>{count("CHECKED_OUT")}</strong><span>Checked out</span></article><article><strong>{count("MAINTENANCE")}</strong><span>Maintenance</span></article></section>
 <section className={`workspace ${admin?"":"viewer"}`}>{admin&&<AssetForm key={editingId ?? "add"} form={form} setForm={setForm} editingId={editingId} cancel={()=>{setEditingId(null);setForm(emptyAsset)}} save={save}/>}<div className="inventory"><div className="section-title"><div><p className="eyebrow">Equipment register</p><h2>Current inventory</h2></div><div className="inventory-tools"><input className="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search assets…" aria-label="Search assets"/><button className="scan-button" onClick={()=>setScanning(true)}>Scan QR code</button></div></div>{message&&<p className="message" role="status">{message}</p>}{loading?<p className="empty">Loading inventory…</p>:visible.length===0?<p className="empty">No matching equipment.</p>:<div className="table-wrap"><table><thead><tr><th>Asset</th><th>Category</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible.map(i=><tr key={i.id}><td><strong>{i.name}</strong><small>{i.assetTag} · {[i.manufacturer,i.model].filter(Boolean).join(" ")||"Details pending"}</small></td><td>{i.categoryName}</td><td>{i.location||"—"}</td><td><span className={`status ${i.status.toLowerCase()}`}>{i.status.replace("_"," ")}</span></td><td><div className="actions">{admin&&<button onClick={()=>edit(i)}>Edit</button>}{(i.status==="AVAILABLE"||i.status==="CHECKED_OUT")&&<button onClick={()=>void transact(i)}>{i.status==="AVAILABLE"?"Check out":"Check in"}</button>}</div></td></tr>)}</tbody></table></div>}</div></section>
 {scanning&&<div className="scanner-backdrop" role="dialog" aria-modal="true" aria-label="Scan equipment QR code"><div className="scanner-card"><div className="section-title"><div><p className="eyebrow">Equipment lookup</p><h2>Scan QR code</h2></div><button className="text-button" onClick={()=>setScanning(false)}>Close</button></div><video ref={videoRef} className="scanner-video" muted playsInline/><p className="scanner-help">Point the camera at a QR code containing the equipment asset tag.</p>{scannerError&&<p className="error" role="alert">{scannerError}</p>}<form className="manual-code" onSubmit={e=>{e.preventDefault();if(manualCode.trim()){selectCode(manualCode);setScanning(false)}}}><label>Enter asset tag manually<input value={manualCode} onChange={e=>setManualCode(e.target.value)} placeholder="AUD-001"/></label><button className="primary">Find equipment</button></form></div></div>}
 {admin&&<section className="users-panel"><div className="section-title"><div><p className="eyebrow">Access control</p><h2>User accounts</h2></div></div><div className="user-grid"><form onSubmit={createUser}><label>Email address<input type="email" required value={newUser.email} onChange={e=>setNewUser({...newUser,email:e.target.value})}/></label><label>Temporary password<input type="password" minLength={12} required value={newUser.password} onChange={e=>setNewUser({...newUser,password:e.target.value})}/><small>At least 12 characters</small></label><label>Role<select value={newUser.role} onChange={e=>setNewUser({...newUser,role:e.target.value as Role})}><option value="USER">Regular user</option><option value="ADMIN">Administrator</option></select></label><button className="primary">Create account</button></form><div className="table-wrap"><table><thead><tr><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.map(a=><tr key={a.id}><td>{a.email}</td><td>{a.role==="ADMIN"?"Administrator":"Regular user"}</td><td>{a.enabled?"Active":"Inactive"}</td><td><button className="outline" disabled={a.id===user.id} onClick={()=>void toggleUser(a)}>{a.enabled?"Deactivate":"Activate"}</button></td></tr>)}</tbody></table></div></div></section>}</main>}

function AssetForm({form,setForm,editingId,cancel,save}:{form:typeof emptyAsset;setForm:(f:typeof emptyAsset)=>void;editingId:number|null;cancel:()=>void;save:(e:FormEvent)=>Promise<string | null>}) {
 const [duplicate, setDuplicate] = useState<{ tag: string; message: string } | null>(null);
 const tagError = duplicate?.tag === form.assetTag ? duplicate.message : undefined;

 async function submit(event: FormEvent) {
  const submittedTag = form.assetTag;
  setDuplicate(null);
  const error = await save(event);
  if (error) setDuplicate({ tag: submittedTag, message: error });
 }

 return <form className="asset-form" onSubmit={submit}><div className="section-title"><div><p className="eyebrow">Asset record</p><h2>{editingId?"Update equipment":"Add equipment"}</h2></div>{editingId&&<button type="button" className="text-button" onClick={cancel}>Cancel</button>}</div>
 <label htmlFor="asset-tag">Asset tag
  <input id="asset-tag" required value={form.assetTag}
   aria-invalid={Boolean(tagError)} aria-describedby={tagError ? "asset-tag-error" : undefined}
   onChange={e => {
    setDuplicate(null);
    setForm({ ...form, assetTag: e.target.value });
   }}/>
 </label>
 {tagError && <p id="asset-tag-error" className="error" role="alert">{tagError}</p>}
 <label>Equipment name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><div className="two"><label>Category<input required value={form.categoryName} onChange={e=>setForm({...form,categoryName:e.target.value})}/></label><label>Location<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label></div><div className="two"><label>Manufacturer<input value={form.manufacturer} onChange={e=>setForm({...form,manufacturer:e.target.value})}/></label><label>Model<input value={form.model} onChange={e=>setForm({...form,model:e.target.value})}/></label></div><label>Serial number<input value={form.serialNumber} onChange={e=>setForm({...form,serialNumber:e.target.value})}/></label><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value as Status})}><option>AVAILABLE</option><option>MAINTENANCE</option><option>RETIRED</option><option>CHECKED_OUT</option></select></label><label>Condition notes<textarea value={form.conditionNotes} onChange={e=>setForm({...form,conditionNotes:e.target.value})}/></label><button className="primary">{editingId?"Save changes":"Add to inventory"}</button></form>}
