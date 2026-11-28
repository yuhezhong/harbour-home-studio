// One set of existing editing fields, presented beside the canvas or in mobile drawers.
export function createEditorShell({onSelect,onRemove,onDone,onResize}){
 const dock=document.querySelector('#editor-dock'),list=document.querySelector('#placed-list'),empty=document.querySelector('#placed-empty');
 const buttons=[...document.querySelectorAll('[data-editor-open]')],panels={catalog:document.querySelector('.library'),placed:document.querySelector('#placed-panel'),properties:document.querySelector('.inspector')};
 let active=null,editing=false,scrollY=0;
 function open(name){active=active===name?null:name;paint();}
 function paint(){document.body.dataset.editorPanel=active||'';for(const b of buttons)b.setAttribute('aria-expanded',String(active===b.dataset.editorOpen));for(const[name,panel]of Object.entries(panels)){panel.classList.toggle('drawer-open',editing&&name===active);}onResize();}
 for(const b of buttons)b.onclick=()=>open(b.dataset.editorOpen);
 for(const b of document.querySelectorAll('[data-editor-close]'))b.onclick=()=>{active=null;paint();};
 document.querySelector('#editor-done').onclick=onDone;
 const search=document.querySelector('#catalog-search');search.oninput=()=>{const q=search.value.trim().toLocaleLowerCase();for(const b of document.querySelectorAll('#catalog button'))b.hidden=!b.textContent.toLocaleLowerCase().includes(q);};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!document.querySelector('dialog[open]')){active=null;paint();}});
 return{
  setEditing(value){if(value&&!editing)scrollY=window.scrollY;editing=value;dock.hidden=!value;if(!value){active=null;paint();window.scrollTo({top:scrollY,behavior:'instant'});}else paint();},
  render(items,selected){
   empty.hidden=items.length>0;list.replaceChildren();document.querySelector('#placed-count').textContent=items.length+' 件';
   for(const item of items){const row=document.createElement('div');row.className='placed-row'+(item.id===selected?' selected':'');
    const select=document.createElement('button');select.className='placed-select';select.setAttribute('aria-pressed',String(item.id===selected));select.setAttribute('aria-label','选中'+item.name);
    const name=document.createElement('strong');name.textContent=item.name;const size=document.createElement('small');size.textContent=[item.w,item.d,item.h].map(v=>Math.round(v*1000)/10).join(' × ')+' cm';select.append(name,size);select.onclick=()=>onSelect(item.id);
    const remove=document.createElement('button');remove.className='placed-remove';remove.textContent='移除';remove.setAttribute('aria-label','从房屋移除'+item.name);remove.onclick=()=>onRemove(item.id);row.append(select,remove);list.append(row);
   }
  }
 };
}
