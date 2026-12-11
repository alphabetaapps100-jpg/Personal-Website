/* Progressive enhancements. Content stays readable without JavaScript. */
(() => {
  'use strict';
  function init() {
    if (document.documentElement.dataset.motionReady) return;
    document.documentElement.dataset.motionReady = 'true';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const q = (s, root=document) => root.querySelector(s);
    const all = (s, root=document) => Array.from(root.querySelectorAll(s));
    const make = (tag, cls, text) => {const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
    const progress=make('div','motion-progress');progress.setAttribute('aria-hidden','true');document.body.append(progress);
    const top=make('button','motion-top','↑');top.type='button';top.setAttribute('aria-label','Back to top');document.body.append(top);
    top.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'}));
    const header=q('.site-header');
    const links=all('.navlinks a[href^="#"]').map(a=>({a,section:document.getElementById(a.getAttribute('href').slice(1))})).filter(x=>x.section);
    let queued=false;
    function scrollState(){
      queued=false;
      const y=window.scrollY, max=document.documentElement.scrollHeight-window.innerHeight;
      progress.style.transform='scaleX('+Math.min(1,Math.max(0,max>0?y/max:0))+')';
      header?.classList.toggle('motion-scrolled',y>16);
      top.classList.toggle('motion-show',y>650);
      const offset=(header?.getBoundingClientRect().height||70)+100;
      let active=null;
      for(const item of links){if(item.section.getBoundingClientRect().top<=offset)active=item.a;}
      if(max>0&&y>=max-8&&links.length)active=links.at(-1).a;
      for(const {a} of links){if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
    }
    function schedule(){if(!queued){queued=true;requestAnimationFrame(scrollState);}}
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    scrollState();
    const ease='cubic-bezier(.22,1,.36,1)';
    function reveal(el,delay=0){
      if(reduced.matches||typeof el.animate!=='function')return;
      el.animate([{opacity:.25,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:680,delay,easing:ease,fill:'none'});
    }
    if(!reduced.matches){
      all('.hero > div > .eyebrow,.hero h1,.hero .role,.hero .intro,.hero .actions,.hero .profile-panel').forEach((el,i)=>reveal(el,i*75));
    }
    const metricNodes=all('.metric b');
    const originals=new Map(metricNodes.map(el=>[el,el.textContent]));
    function count(el){
      const label=originals.get(el);if(reduced.matches||!label)return;
      const match=label.match(/^(€?)([\d,]+)(k?\+?)$/);if(!match)return;
      const [,prefix,digits,suffix]=match,end=Number(digits.replace(/,/g,''));
      if(!Number.isFinite(end))return;
      const visual=make('span','','');visual.setAttribute('aria-hidden','true');
      el.textContent='';el.setAttribute('aria-label',label);el.append(visual);
      const start=performance.now();
      const frame=now=>{const t=reduced.matches?1:Math.min(1,(now-start)/1050);const n=Math.round(end*(1-Math.pow(1-t,3)));visual.textContent=prefix+(digits.includes(',')?n.toLocaleString('en-US'):n)+suffix;if(t<1)requestAnimationFrame(frame);else{el.textContent=label;el.removeAttribute('aria-label');}};
      requestAnimationFrame(frame);
    }
    const grants=all('.grant-row').map(el=>({el,amount:Number((el.lastElementChild?.textContent||'').replace(/[^0-9.]/g,''))})).filter(x=>x.amount>0);
    const maxGrant=Math.max(1,...grants.map(x=>x.amount));
    grants.forEach(({el,amount})=>{el.classList.add('motion-grant');el.style.setProperty('--grant-share',(amount/maxGrant*100)+'%');});
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        let i=0;
        for(const entry of entries){if(!entry.isIntersecting)continue;const el=entry.target;observer.unobserve(el);if(originals.has(el))count(el);else if(el.classList.contains('motion-grant'))el.classList.add('motion-visible');else reveal(el,Math.min(i++*45,180));}
      },{threshold:.12});
      all('.section .heading,.section .card,.section .paper,.section .entry,.contact .shell,.metric b,.grant-row.motion-grant').forEach(el=>observer.observe(el));
    }else grants.forEach(({el})=>el.classList.add('motion-visible'));
    // Filter working papers by their existing status text, not inferred publication claims.
    const papers=q('.research-list');
    if(papers){
      const rows=all('.paper',papers);
      if(rows.length){
        const tools=make('div','motion-tools');tools.setAttribute('role','group');tools.setAttribute('aria-label','Filter manuscripts');
        const status=make('span','motion-status');status.setAttribute('role','status');
        const filters=[['All','all'],['Under review','review'],['Work in progress','progress']];
        const buttons=filters.map(([label,value])=>{const b=make('button','',label);b.type='button';b.dataset.filter=value;b.setAttribute('aria-pressed',String(value==='all'));tools.append(b);return b;});
        function apply(value){let shown=0;rows.forEach(row=>{const s=(q('p',row)?.textContent||'').toLowerCase();const keep=value==='all'||(value==='review'&&s.includes('under review'))||(value==='progress'&&s.includes('work in progress'));row.hidden=!keep;if(keep)shown++;});buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===value)));status.textContent=shown+' of '+rows.length+' manuscripts';schedule();}
        buttons.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.filter)));tools.append(status);papers.before(tools);apply('all');
      }
    }
    // Search software skills without changing their self-assessed categories.
    const skills=q('.skills-grid');
    if(skills){
      const chips=all('.chip',skills);
      if(chips.length){
        const tools=make('div','motion-tools');
        const input=make('input','motion-search');input.type='search';input.placeholder='Find a software skill…';input.setAttribute('aria-label','Find a software skill');
        const status=make('span','motion-status');status.setAttribute('role','status');tools.append(input,status);skills.before(tools);
        const search=()=>{const term=input.value.trim().toLowerCase();let shown=0;chips.forEach(chip=>{chip.hidden=!chip.textContent.toLowerCase().includes(term);if(!chip.hidden)shown++;});status.textContent=term?shown+' of '+chips.length+' skills':'';schedule();};
        input.addEventListener('input',search);
      }
    }
    // Keep existing mobile menu behavior; add Escape to dismiss it.
    const menu=q('.menu'),nav=q('.navlinks');
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.focus();}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
