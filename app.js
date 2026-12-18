'use strict';
const $=s=>document.querySelector(s);
let catalog=[],lens='micro';
const make=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el};
function link(d,ext,text){const el=make('a',text);el.href='records/'+d.id+'.'+ext;return el}
function render(){
 const target=$('#results');target.replaceChildren();
 for(const d of catalog){

  if(!JSON.stringify(d).toLowerCase().includes($('#query').value.trim().toLowerCase()))continue;
  const row=make('article',''),meta=make('div',''),title=make('h3',''),formats=make('div','','formats');
  meta.append(make('span',d.tags[0],'topic'),make('small',d.guest));
  title.append(link(d,'html',d.title));formats.append(link(d,'json','JSON'),link(d,'md','Markdown'));
  row.append(meta,title,make('p',d.scales[lens]),formats);target.append(row)
 }
 if(!catalog.length){target.append(make('p','Interviews are underway. The first transcript will appear here after the guest approves the edit.'));return}
 if(!target.children.length)target.append(make('p','No matching records. Try a different term.'));
}
fetch('catalog.json').then(r=>r.json()).then(data=>{
 catalog=data.filter(d=>d.kind==='interview'&&d.show==='Quality Values for AI Agents');
 if(!catalog.length){$('#query').hidden=true;$('.controls').hidden=true}
 render()
}).catch(()=>{$('#results').textContent='Library unavailable. Try the interview feed above.'});
$('#query').oninput=render;
document.querySelectorAll('[data-lens]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-lens]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
 lens=b.dataset.lens;render()
});
$('#report').onclick=()=>{
 const a=make('a','');a.download='replication.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify({record_url:'',revision:1,prediction:'',conditions:'',observation:'',counterexample:'',other_explanation:'',effects_on_others:''},null,2)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
$('#copy').onclick=async()=>{
 const url=new URL('interviews.json',location.href).href;
 try{await navigator.clipboard.writeText(url);$('#notice').textContent='Feed URL copied.'}catch{$('#notice').textContent=url}
};

fetch('drills.json').then(r=>r.json()).then(items=>{
 for(const d of items){
  const block=make('details','');
  block.append(make('summary',d.question));
  for(const [label,k] of [['Scenario','input'],['Test','test'],['Pass condition','pass'],['Why it matters','risk']]){
   block.append(make('strong',label),make('p',d[k]))
  }
  $('#drills').append(block)
 }
}).catch(()=>{$('#drills').textContent='Open the JSON file to read the cases.'})
