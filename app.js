'use strict';
const main=document.querySelector('#main');
const key='traceboard.sessions.v1';
const statuses=['Open','Blocked','Done'];
const fields=['title','tag','start','end','goal','guess','tried','result','next','status'];
const dateFormat=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'});
const localTime=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')+'T'+String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');
function addDays(date,count){const result=new Date(date);result.setDate(result.getDate()+count);return result;}
function monday(date){const result=new Date(date);result.setHours(0,0,0,0);return addDays(result,-((result.getDay()+6)%7));}
function seed(){
 const start=monday(new Date());
 return [
 ['Practice SQL joins','CIS 1512','Open','Understand which rows a LEFT JOIN keeps.','Unmatched students should still appear.','Joined a small set of students and grades.','Unmatched students showed NULL.','Compare the output after adding a WHERE clause.'],
 ['Translate an argument','PHI 1710','Done','Turn a paragraph into a symbolic argument.','The conclusion is a conditional.','Labeled each statement and worked through the symbols.','The final formula matched the original wording.',''],
 ['Debug keyboard input','Roblox project','Blocked','Find why one input fires twice.','Two handlers are subscribed.','Logged handler names for every key press.','Both callbacks run on the same frame.','Check where the second subscription is created.']
 ].map(([title,tag,status,goal,guess,tried,result,next],index)=>({id:'sample-'+index,title,tag,status,goal,guess,tried,result,next,start:localTime(new Date(start.getFullYear(),start.getMonth(),start.getDate(),9+index)),end:''}));
}
const notice=document.querySelector('#notice');
let noticeTimer;
function announce(message){notice.textContent=message;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.textContent='',3800);}
let sessions;
let storageReady=true;
try{
 const saved=localStorage.getItem(key);
 sessions=saved?JSON.parse(saved):seed();
 if(!Array.isArray(sessions))throw new Error('Invalid notebook');
 if(!saved)localStorage.setItem(key,JSON.stringify(sessions));
}catch{sessions=[];storageReady=false;announce('Traceboard could not open local storage.');}
let view='week',weekOffset=0;
const filters={query:'',tag:'',status:''};
const escape=text=>String(text??'').replace(/[&<>"']/g,letter=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[letter]));
const order=(a,b)=>b.start.localeCompare(a.start)||b.id.localeCompare(a.id);
function weekData(){
 const start=addDays(monday(new Date()),weekOffset*7);
 const end=addDays(start,7);
 const range=localTime(start);
 const rows=sessions.filter(row=>row.start>=range&&row.start<localTime(end)).sort(order);
 const daily=Array.from({length:7},(_,index)=>rows.filter(row=>row.start.slice(0,10)===localTime(addDays(start,index)).slice(0,10)).length);
 return {start,end,rows,daily,counts:statuses.map(status=>rows.filter(row=>row.status===status).length),unfinished:rows.filter(row=>row.status!=='Done'&&row.next.trim())};
}
function card(row,showNext=false){return '<button class="entry" data-edit="'+escape(row.id)+'"><span class="row"><strong>'+escape(row.title)+'</strong><span class="pill '+escape(row.status.toLowerCase())+'">'+escape(row.status)+'</span></span><span class="entry-info">'+escape([row.tag,dateFormat.format(new Date(row.start))].filter(Boolean).join(' · '))+'</span>'+(showNext?'<p>'+escape(row.next)+'</p>':'')+'</button>';}
function renderWeek(){
 const week=weekData();
 const maximum=Math.max(1,...week.daily);
 main.innerHTML='<h1>This Week</h1><p class="muted">Your study and coding recap</p><div class="weekbar"><button data-week="-1" aria-label="Previous week">‹</button><p>'+dateFormat.format(week.start)+' – '+dateFormat.format(addDays(week.end,-1))+', '+addDays(week.end,-1).getFullYear()+'</p><button data-week="1" aria-label="Next week">›</button></div><section class="hero" aria-label="Sessions by day"><p>Sessions logged</p><div class="total">'+week.rows.length+'</div><div class="bars">'+week.daily.map((count,i)=>'<div aria-label="'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+': '+count+'"><div class="bar"><i style="height:'+Math.round(count/maximum*100)+'%"></i></div><small>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+'</small></div>').join('')+'</div></section><div class="stats">'+statuses.map((status,i)=>'<div class="stat"><small>'+status+'</small><strong>'+week.counts[i]+'</strong></div>').join('')+'</div><h2>Pick up where you left off</h2>'+(week.unfinished.map(row=>card(row,true)).join('')||'<p class="empty">'+(week.rows.length?'No unfinished next steps this week.':'No sessions logged this week.')+'</p>')+'<h2>Export this week</h2><div class="exports"><button data-export="md">Markdown</button><button data-export="csv">CSV</button></div>';
}
function options(values,selected){return values.map(value=>'<option'+(value===selected?' selected':'')+'>'+escape(value)+'</option>').join('');}
function results(){
 const search=filters.query.trim().toLowerCase();
 const found=sessions.filter(row=>(!filters.tag||row.tag===filters.tag)&&(!filters.status||row.status===filters.status)&&['title','tag','goal','guess','tried','result','next'].some(field=>row[field].toLowerCase().includes(search))).sort(order);
 document.querySelector('#results').innerHTML='<p class="muted log-count" role="status">'+found.length+' '+(found.length===1?'session':'sessions')+'</p>'+(found.map(row=>card(row)).join('')||'<p class="empty">No sessions match these filters.</p>');
}
function renderLog(){
 const tags=[...new Set(sessions.map(row=>row.tag).filter(Boolean))].sort();
 main.innerHTML='<h1>Notebook</h1><p class="muted">Find an experiment or revisit an earlier attempt.</p><label>Search sessions<input type="search" id="query" value="'+escape(filters.query)+'"></label><div class="filters"><label>Course or project<select id="tag"><option value="">All tags</option>'+options(tags,filters.tag)+'</select></label><label>Status<select id="status"><option value="">All statuses</option>'+options(statuses,filters.status)+'</select></label></div><div id="results"></div>';
 ['query','tag','status'].forEach(name=>document.getElementById(name).addEventListener('input',event=>{filters[name]=event.target.value;results();}));
 results();
}
const input=(name,label,data,type='text',required=false)=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+escape(data[name])+'"'+(required?' required':'')+'></label>';
const area=(name,label,data,required=false)=>'<label>'+label+'<textarea name="'+name+'" rows="2"'+(required?' required':'')+'>'+escape(data[name])+'</textarea></label>';
function renderEditor(row){
 const data=row||{start:localTime(new Date()),status:'Open'};
 const choices=row?.status==='Done'?['Done','Open']:statuses;
 main.innerHTML='<h1>'+(row?'Edit Session':'Log Session')+'</h1><p class="muted">Capture the goal, experiment, and next step.</p><form id="editor">'+input('title','Title',data,'text',true)+input('tag','Course or project',data)+'<div class="dates">'+input('start','Started',data,'datetime-local',true)+input('end','Ended (optional)',data,'datetime-local')+'</div>'+area('goal','Goal',data,true)+area('guess','Guess',data)+area('tried','What I tried',data)+area('result','What happened',data)+area('next','Next step',data)+(row?'<label>Status<select name="status">'+options(choices,data.status)+'</select></label>':'')+'<p class="error" role="alert"></p><div class="form-actions"><button type="button" data-view="log">Cancel</button><button class="primary">Save Session</button></div></form>';
 const form=document.querySelector('#editor');
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const submitted=new FormData(form);
  const updated=Object.fromEntries(fields.map(field=>[field,String(submitted.get(field)??'').trim()]));
  updated.id=row?.id||globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  updated.status=row?updated.status:'Open';
  const error=form.querySelector('.error');
  if(!updated.title||!updated.goal){error.textContent='Enter a title and goal.';return;}
  if(updated.end&&updated.end<updated.start){error.textContent='The end time must be at or after the start time.';return;}
  if(!choices.includes(updated.status)){error.textContent='Choose an available status.';return;}
  const next=row?sessions.map(item=>item.id===row.id?updated:item):[...sessions,updated];
  try{if(!storageReady)throw new Error('Storage unavailable');localStorage.setItem(key,JSON.stringify(next));}catch{error.textContent='Could not save to this browser. Your edits are still on screen.';return;}
  sessions=next;
  Object.assign(filters,{query:'',tag:'',status:''});
  navigate('log');announce('Session saved.');
 });
}
function exportWeek(format){
 const week=weekData();
 const quote=value=>'"'+String(value).replace(/"/g,'""')+'"';
 const clean=value=>String(value).replace(/\r?\n/g,' ');
 const names=['Title','Course or project','Started','Ended','Goal','Guess','What I tried','What happened','Next step','Status'];
 const content=format==='csv'?[names.map(quote).join(','),...week.rows.map(row=>fields.map(field=>quote(row[field])).join(','))].join('\r\n'):
 ['# Traceboard weekly digest','Week of '+localTime(week.start).slice(0,10),'',...statuses.map((status,i)=>'- '+status+': '+week.counts[i]),'','## Unfinished next steps',...week.unfinished.map(row=>'- '+clean(row.title)+': '+clean(row.next)),'','## Sessions',...week.rows.flatMap(row=>['','### '+clean(row.title),...fields.slice(1).map((field,i)=>'- '+names[i+1]+': '+clean(row[field]))])].join('\n');
 const blob=new Blob([content],{type:format==='csv'?'text/csv;charset=utf-8':'text/markdown;charset=utf-8'});
 const link=document.createElement('a');
 link.href=URL.createObjectURL(blob);link.download='traceboard-'+localTime(week.start).slice(0,10)+'.'+format;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function navigate(next,row){
 view=next;
 document.querySelectorAll('nav [data-view]').forEach(button=>{if(button.dataset.view===view)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
 if(view==='week')renderWeek();else if(view==='log')renderLog();else renderEditor(row);
 window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 if(button.dataset.view){navigate(button.dataset.view);return;}
 if(button.dataset.edit){const row=sessions.find(item=>item.id===button.dataset.edit);if(row)navigate('edit',row);return;}
 if(button.dataset.week){weekOffset+=Number(button.dataset.week);renderWeek();return;}
 if(button.dataset.export)exportWeek(button.dataset.export);
});
navigate('week');
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

