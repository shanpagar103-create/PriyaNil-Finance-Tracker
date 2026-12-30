import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
const client=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id), error=t=>$('cloudError').textContent=t;
let user=null,ready=false,hydrating=false,timer=null,remoteVersion=0;
const prefixes=['np-','priyanil-'];
const tracked=k=>prefixes.some(p=>k.startsWith(p))&&!/auth|recovery|extra-users|collapsed-sections/.test(k);
const nativeSet=Storage.prototype.setItem;
const nativeRemove=Storage.prototype.removeItem;
function snapshot(){const out={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(tracked(k))out[k]=localStorage.getItem(k)}return out}
function hydrate(data){hydrating=true;for(const k of Object.keys(localStorage).filter(tracked))nativeRemove.call(localStorage,k);for(const [k,v] of Object.entries(data||{}))if(tracked(k))nativeSet.call(localStorage,k,v);hydrating=false}
function queue(){if(!ready||hydrating)return;clearTimeout(timer);timer=setTimeout(save,900)}
Storage.prototype.setItem=function(k,v){nativeSet.call(this,k,v);if(this===localStorage&&tracked(k))queue()};
Storage.prototype.removeItem=function(k){nativeRemove.call(this,k);if(this===localStorage&&tracked(k))queue()};
async function save(){if(!user)return;const data=snapshot();const {data:res,error:e}=await client.rpc('save_shared_snapshot',{expected_version:remoteVersion,new_data:data});if(e){console.error(e);alert('Cloud save conflict or failure. Refresh to load the latest shared data.');return}remoteVersion=res;}
async function start(){const {data:membership,error:me}=await client.from('members').select('user_id').eq('user_id',user.id).maybeSingle();if(me||!membership){error('This account is not authorized. Ask the administrator to add your user ID.');return}
const {data:row,error:e}=await client.from('shared_state').select('data,version').eq('id',1).single();if(e){error(e.message);return}remoteVersion=row.version;hydrate(row.data);
$('cloudGate').style.display='none';$('cloudLogout').style.display='block';document.body.classList.remove('auth-locked');document.documentElement.classList.remove('auth-pending');
if(!ready){ready=true;const s=document.createElement('script');s.src='./dashboard.js';document.body.appendChild(s)}
client.channel('shared-state-changes').on('postgres_changes',{event:'UPDATE',schema:'public',table:'shared_state',filter:'id=eq.1'},payload=>{if(payload.new.version>remoteVersion){if(document.activeElement?.matches('input,select,textarea'))return;remoteVersion=payload.new.version;hydrate(payload.new.data);location.reload()}}).subscribe();
}
$('cloudSignIn').onclick=async()=>{error('');const {data,error:e}=await client.auth.signInWithPassword({email:$('cloudEmail').value.trim(),password:$('cloudPassword').value});if(e)return error(e.message);user=data.user;await start()};
$('cloudSignUp').onclick=async()=>{error('');const {error:e}=await client.auth.signUp({email:$('cloudEmail').value.trim(),password:$('cloudPassword').value});error(e?e.message:'Check your email to confirm registration. An administrator must also authorize access.')};
$('cloudLogout').onclick=async()=>{await client.auth.signOut();location.reload()};
const {data:{session}}=await client.auth.getSession();if(session){user=session.user;await start()}
