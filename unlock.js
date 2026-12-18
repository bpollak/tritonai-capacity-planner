'use strict'
const get=q=>document.querySelector(q)
const statusBox=get('#status')
async function unlock(secret){
 statusBox.textContent='Opening planner…'
 try{
  const raw=secret.trim()
  if(!/^[\w-]{43}$/.test(raw))throw Error()
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(raw.replace(/-/g,'+').replace(/_/g,'/')+'='),v=>v.charCodeAt(0)),{name:'AES-GCM'},false,['decrypt'])
  const res=await fetch('./planner.bin',{cache:'no-store'})
  if(!res.ok)throw Error('load')
  const bytes=new Uint8Array(await res.arrayBuffer())
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
  const frame=document.createElement('iframe')
  frame.title='TritonAI investment planner'
  frame.onload=()=>{
   frame.onload=null
   const doc=frame.contentDocument
   doc.open()
   doc.write(new TextDecoder().decode(data))
   doc.close()
  }
  frame.src='./viewer.html'
  document.body.className='unlocked'
  document.body.replaceChildren(frame)
 }catch(e){statusBox.textContent=e.message==='load'?'Unable to load the model. Reload and try again.':'Unable to unlock. Check the key or choose the supplied unlock file.'}
}
get('#choose').onclick=()=>get('#file').click()
get('#file').onchange=async e=>{const file=e.target.files[0];if(!file)return;e.target.value='';if(file.size>256){statusBox.textContent='Use the small text file supplied with the link.';return}await unlock(await file.text())}
get('form').onsubmit=e=>{e.preventDefault();const box=get('form input'),v=box.value;box.value='';unlock(v)}
