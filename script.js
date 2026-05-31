/* ─── PRELOADER ───────────────────────────────────────── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('preloader').classList.add('hidden');
  }, 2000);
});

/* ─── CURSOR ──────────────────────────────────────────── */
const cur = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; cur.style.left=mx+'px'; cur.style.top=my+'px'; });
(function animRing(){
  rx+=(mx-rx)*.12; ry+=(my-ry)*.12;
  ring.style.left=rx+'px'; ring.style.top=ry+'px';
  requestAnimationFrame(animRing);
})();
document.querySelectorAll('a,button,.proj-card,.skill-card,.stat-card').forEach(el => {
  el.addEventListener('mouseenter', ()=>{ cur.style.transform='translate(-50%,-50%) scale(2.5)'; ring.style.width='60px'; ring.style.height='60px'; });
  el.addEventListener('mouseleave', ()=>{ cur.style.transform='translate(-50%,-50%) scale(1)'; ring.style.width='36px'; ring.style.height='36px'; });
});

/* ─── NAVBAR ──────────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', ()=>{ navbar.classList.toggle('scrolled', window.scrollY > 60); });

/* ─── HAMBURGER ───────────────────────────────────────── */
const mob = document.getElementById('mobileNav');
document.getElementById('hamburger').addEventListener('click', ()=> mob.classList.add('open'));
document.getElementById('mobClose').addEventListener('click', ()=> mob.classList.remove('open'));
document.querySelectorAll('.mob-link').forEach(a => a.addEventListener('click', ()=> mob.classList.remove('open')));

/* ─── PARTICLE CANVAS — MAGNETIC SYSTEM ──────────────────── */
(function(){
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  let W,H,mouse={x:-9999,y:-9999};
  let particles=[], explosions=[];

  function resize(){ W=canvas.width=canvas.offsetWidth; H=canvas.height=canvas.offsetHeight; }
  resize(); window.addEventListener('resize',resize);

  canvas.addEventListener('mousemove', e=>{
    const r=canvas.getBoundingClientRect();
    mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top;
  });
  canvas.addEventListener('mouseleave',()=>{ mouse.x=-9999; mouse.y=-9999; });

  /* Click → explosion burst */
  canvas.addEventListener('click', e=>{
    const r=canvas.getBoundingClientRect();
    const cx=e.clientX-r.left, cy=e.clientY-r.top;
    for(let i=0;i<30;i++){
      const angle=Math.random()*Math.PI*2;
      const speed=Math.random()*6+2;
      explosions.push({
        x:cx,y:cy,
        vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
        r:Math.random()*2.5+1,
        alpha:1,
        color: Math.random()>.5 ? '38,100,140' : '70,90,160',
        life:1
      });
    }
  });

  const COLORS=['38,100,140','70,90,160','30,130,100'];
  const N = window.innerWidth < 600 ? 35 : 80;
  for(let i=0;i<N;i++){
    particles.push({
      x:Math.random()*W, y:Math.random()*H,
      ox:0, oy:0,
      vx:(Math.random()-.5)*.4, vy:(Math.random()-.5)*.4,
      r:Math.random()*2.2+.6,
      alpha:Math.random()*.25+.08,
      color:COLORS[Math.floor(Math.random()*COLORS.length)],
      pulse:Math.random()*Math.PI*2,
      pulseSpeed:Math.random()*.02+.01
    });
  }

  /* Flowing aurora lines */
  let auroraT=0;
  function drawAurora(){
    auroraT+=.004;
    for(let l=0;l<3;l++){
      ctx.beginPath();
      const yBase=H*(0.3+l*0.2);
      const amp=60+l*20;
      const freq=0.003+l*0.001;
      const phaseOff=l*1.3;
      ctx.moveTo(0, yBase+Math.sin(auroraT+phaseOff)*amp);
      for(let x=0;x<=W;x+=8){
        const y=yBase+Math.sin(x*freq+auroraT+phaseOff)*amp+Math.cos(x*freq*2+auroraT*.7)*amp*.3;
        ctx.lineTo(x,y);
      }
      const colors=['rgba(38,100,140,','rgba(60,80,150,','rgba(30,120,90,'];
      ctx.strokeStyle=colors[l]+'0.018)';
      ctx.lineWidth=60;
      ctx.stroke();
    }
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    drawAurora();

    /* Connections with color gradient */
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const dx=particles[i].x-particles[j].x;
        const dy=particles[i].y-particles[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if(d<160){
          const alpha=(1-d/160)*.08;
          const grad=ctx.createLinearGradient(particles[i].x,particles[i].y,particles[j].x,particles[j].y);
          grad.addColorStop(0,`rgba(${particles[i].color},${alpha})`);
          grad.addColorStop(1,`rgba(${particles[j].color},${alpha})`);
          ctx.beginPath();
          ctx.strokeStyle=grad;
          ctx.lineWidth=.6;
          ctx.moveTo(particles[i].x,particles[i].y);
          ctx.lineTo(particles[j].x,particles[j].y);
          ctx.stroke();
        }
      }
    }

    /* Particles with magnetic repulsion + glow */
    particles.forEach(p=>{
      p.pulse+=p.pulseSpeed;
      const glowR=p.r*(1+Math.sin(p.pulse)*.4);

      /* Mouse repulsion (150px radius) */
      const dx=p.x-mouse.x, dy=p.y-mouse.y;
      const d=Math.sqrt(dx*dx+dy*dy);
      if(d<150 && d>0){
        const force=(150-d)/150*2.5;
        p.vx+=(dx/d)*force*.15;
        p.vy+=(dy/d)*force*.15;
      }

      /* Speed cap */
      const speed=Math.sqrt(p.vx*p.vx+p.vy*p.vy);
      if(speed>3){ p.vx=(p.vx/speed)*3; p.vy=(p.vy/speed)*3; }

      /* Friction */
      p.vx*=.98; p.vy*=.98;

      p.x+=p.vx; p.y+=p.vy;
      if(p.x<0){p.x=0;p.vx*=-1;} if(p.x>W){p.x=W;p.vx*=-1;}
      if(p.y<0){p.y=0;p.vy*=-1;} if(p.y>H){p.y=H;p.vy*=-1;}

      /* Glow halo */
      const grd=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,glowR*4);
      grd.addColorStop(0,`rgba(${p.color},${p.alpha})`);
      grd.addColorStop(1,`rgba(${p.color},0)`);
      ctx.beginPath();
      ctx.arc(p.x,p.y,glowR*2,0,Math.PI*2);
      ctx.fillStyle=grd; ctx.fill();

      /* Core dot */
      ctx.beginPath();
      ctx.arc(p.x,p.y,glowR,0,Math.PI*2);
      ctx.fillStyle=`rgba(${p.color},${p.alpha})`;
      ctx.fill();
    });

    /* Explosion particles */
    explosions.forEach((e,i)=>{
      e.x+=e.vx; e.y+=e.vy;
      e.vx*=.92; e.vy*=.92;
      e.life-=.025;
      e.alpha=e.life;
      if(e.life<=0){ explosions.splice(i,1); return; }
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r*e.life,0,Math.PI*2);
      ctx.fillStyle=`rgba(${e.color},${e.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
})();

/* ─── SCROLL REVEAL ───────────────────────────────────── */
const reveals = document.querySelectorAll('.reveal');
const tls = document.querySelectorAll('.tl-item');
const obs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('visible'); });
},{threshold:.12});
reveals.forEach(el=>obs.observe(el));
tls.forEach(el=>obs.observe(el));

/* ─── SKILL BARS ──────────────────────────────────────── */
// Handled below in the SKILL BAR SHIMMER section

/* ─── 3D TILT ─────────────────────────────────────────── */
document.querySelectorAll('[data-tilt]').forEach(card=>{
  card.addEventListener('mousemove', e=>{
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5;
    const y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(800px) rotateX(${-y*10}deg) rotateY(${x*10}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave',()=>{
    card.style.transform='perspective(800px) rotateX(0) rotateY(0) translateY(0)';
  });
});

/* ─── CONTACT FORM ────────────────────────────────────── */
document.getElementById('formSubmit').addEventListener('click', ()=>{
  const n=document.getElementById('fname').value.trim();
  const e=document.getElementById('femail').value.trim();
  const m=document.getElementById('fmsg').value.trim();
  if(!n||!e||!m){ return; }
  document.getElementById('formMsg').style.display='block';
  document.getElementById('fname').value='';
  document.getElementById('femail').value='';
  document.getElementById('fsubject').value='';
  document.getElementById('fmsg').value='';
  setTimeout(()=>{ document.getElementById('formMsg').style.display='none'; },5000);
});

/* ─── TEXT SCRAMBLE EFFECT ─────────────────────────────── */
class TextScramble {
  constructor(el){ this.el=el; this.chars='!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ01'; this.update=this.update.bind(this); }
  setText(newText){
    const old=this.el.innerText;
    const len=Math.max(old.length,newText.length);
    const prom=new Promise(r=>this.resolve=r);
    this.queue=[];
    for(let i=0;i<len;i++){
      const from=old[i]||''; const to=newText[i]||'';
      const start=Math.floor(Math.random()*28);
      const end=start+Math.floor(Math.random()*28)+8;
      this.queue.push({from,to,start,end,char:''});
    }
    cancelAnimationFrame(this.frameReq);
    this.frame=0; this.update(); return prom;
  }
  update(){
    let output=''; let complete=0;
    for(let i=0;i<this.queue.length;i++){
      let {from,to,start,end,char}=this.queue[i];
      if(this.frame>=end){ complete++; output+=to; }
      else if(this.frame>=start){
        if(!char||Math.random()<.28){ char=this.chars[Math.floor(Math.random()*this.chars.length)]; this.queue[i].char=char; }
        output+=`<span style="color:var(--neon-b);opacity:.7">${char}</span>`;
      } else { output+=from; }
    }
    this.el.innerHTML=output;
    if(complete===this.queue.length){ this.resolve(); } else { this.frameReq=requestAnimationFrame(this.update); this.frame++; }
  }
}

/* Apply scramble to nav logo on hover */
const logoEl=document.querySelector('.nav-logo');
if(logoEl){
  const fx=new TextScramble(logoEl);
  logoEl.addEventListener('mouseenter',()=>fx.setText('AZ.DEV'));
}

/* Scramble hero title on load */
const line1=document.querySelector('.hero-title .line1');
const line2=document.querySelector('.hero-title .line2');
if(line1){
  setTimeout(()=>{
    const fx1=new TextScramble(line1);
    fx1.setText('Abdelaziz');
  }, 600);
}

/* ─── MAGNETIC BUTTONS ─────────────────────────────────── */
document.querySelectorAll('.btn-primary,.btn-secondary,.nav-cta').forEach(btn=>{
  btn.addEventListener('mousemove', e=>{
    const r=btn.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2;
    const y=e.clientY-r.top-r.height/2;
    btn.style.transform=`translate(${x*.18}px,${y*.18}px) translateY(-2px)`;
  });
  btn.addEventListener('mouseleave',()=>{ btn.style.transform=''; });
});

/* ─── TYPEWRITER FOR HERO SUB ──────────────────────────── */
(function(){
  const sub=document.querySelector('.hero-sub');
  if(!sub) return;
  const phrases=['hardware', 'software', 'intelligent systems'];
  const colored=sub.querySelectorAll('span');
  let idx=0;
  setInterval(()=>{
    if(colored.length>0){
      colored.forEach((s,i)=>{
        s.style.transition='opacity .3s';
        s.style.opacity='0';
        setTimeout(()=>{ s.style.opacity='1'; },350);
      });
    }
    idx=(idx+1)%3;
  }, 3000);
})();

/* ─── COUNT-UP ANIMATION ───────────────────────────────── */
function countUp(el,target,suffix=''){
  let start=0;
  const isNum=/^\d+$/.test(String(target));
  if(!isNum) return;
  const step=Math.ceil(target/60);
  const timer=setInterval(()=>{
    start+=step;
    if(start>=target){ el.textContent=target+suffix; clearInterval(timer); }
    else el.textContent=start+suffix;
  },25);
}
const statObs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      const num=e.target.querySelector('.stat-num');
      if(num && !num.dataset.counted){
        num.dataset.counted='1';
        const val=parseInt(num.textContent);
        if(!isNaN(val)) countUp(num,val,'+');
      }
    }
  });
},{threshold:.5});
document.querySelectorAll('.stat-card').forEach(c=>statObs.observe(c));

/* ─── CURSOR TRAIL ─────────────────────────────────────── */
(function(){
  const trail=[];
  const N=12;
  for(let i=0;i<N;i++){
    const d=document.createElement('div');
    d.style.cssText=`position:fixed;width:${6-i*.35}px;height:${6-i*.35}px;border-radius:50%;background:rgba(38,100,140,${.25-i*.02});pointer-events:none;z-index:9997;transform:translate(-50%,-50%);transition:opacity .3s`;
    document.body.appendChild(d);
    trail.push({el:d,x:0,y:0});
  }
  let mx=0,my=0;
  document.addEventListener('mousemove',e=>{ mx=e.clientX; my=e.clientY; });
  (function animTrail(){
    let px=mx,py=my;
    trail.forEach((t,i)=>{
      t.x+=(px-t.x)*(1-.08*i);
      t.y+=(py-t.y)*(1-.08*i);
      t.el.style.left=t.x+'px';
      t.el.style.top=t.y+'px';
      px=t.x; py=t.y;
    });
    requestAnimationFrame(animTrail);
  })();
})();

/* ─── SCROLL PROGRESS BAR ──────────────────────────────── */
(function(){
  const bar=document.createElement('div');
  bar.id='scroll-bar';
  bar.style.cssText='position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,#38bdf8,#818cf8,#34d399);z-index:10001;transition:width .1s;pointer-events:none;box-shadow:0 0 8px rgba(56,189,248,.6),0 0 20px rgba(56,189,248,.2)';
  document.body.appendChild(bar);
  window.addEventListener('scroll',()=>{
    const pct=window.scrollY/(document.documentElement.scrollHeight-window.innerHeight)*100;
    bar.style.width=pct+'%';
  });
})();

/* ─── SECTION ACTIVE HIGHLIGHT ─────────────────────────── */
(function(){
  const sections=document.querySelectorAll('section[id]');
  const links=document.querySelectorAll('.nav-links a');
  const sectionObs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        links.forEach(l=>{
          const active=l.getAttribute('href')==='#'+e.target.id;
          l.style.color=active?'var(--text)':'';
          l.style.setProperty('--aw','100%');
          if(!active) l.style.removeProperty('--aw');
        });
      }
    });
  },{threshold:.4});
  sections.forEach(s=>sectionObs.observe(s));
})();

/* ─── PROJ CARD SPOTLIGHT ──────────────────────────────── */
document.querySelectorAll('.proj-card,.expo-card,.skill-card').forEach(card=>{
  card.addEventListener('mousemove', e=>{
    const r=card.getBoundingClientRect();
    const x=e.clientX-r.left;
    const y=e.clientY-r.top;
    card.style.setProperty('--sx',x+'px');
    card.style.setProperty('--sy',y+'px');
    card.style.background=`radial-gradient(300px circle at ${x}px ${y}px, rgba(56,189,248,.07), rgba(6,15,30,.9) 50%)`;
  });
  card.addEventListener('mouseleave',()=>{ card.style.background=''; });
});
window.addEventListener('scroll', ()=>{
  const y=window.scrollY;
  const glow=document.querySelector('.hero-glow');
  if(glow) glow.style.transform=`translate(-50%,calc(-50% + ${y*.15}px))`;
});

/* ─── IMAGE SLIDER ─────────────────────────────────── */
const sliderState = {};
function slideImg(id, next) {
  const track = document.getElementById(id+'-track');
  if (!track) return;
  const imgs = track.querySelectorAll('img');
  const total = imgs.length;
  if (!sliderState[id]) sliderState[id] = 0;
  sliderState[id] = next ? (sliderState[id]+1)%total : (sliderState[id]-1+total)%total;
  track.style.transform = `translateX(-${sliderState[id]*100}%)`;
  updateDots(id, sliderState[id]);
}
function goSlide(id, idx) {
  const track = document.getElementById(id+'-track');
  if (!track) return;
  sliderState[id] = idx;
  track.style.transform = `translateX(-${idx*100}%)`;
  updateDots(id, idx);
}
function updateDots(id, idx) {
  const slider = document.getElementById(id+'-slider');
  if (!slider) return;
  slider.querySelectorAll('.slider-dot').forEach((d,i) => d.classList.toggle('active', i===idx));
}


/* ─── EXPO SLIDER ──────────────────────────────────── */
const expoState = {};
function slideExpo(id, next) {
  const track = document.getElementById(id+'-track');
  if (!track) return;
  const imgs = track.querySelectorAll('img');
  const total = imgs.length;
  if (!expoState[id]) expoState[id] = 0;
  expoState[id] = next ? (expoState[id]+1)%total : (expoState[id]-1+total)%total;
  track.style.transform = `translateX(-${expoState[id]*100}%)`;
  updateExpoDots(id, expoState[id]);
}
function goExpo(id, idx) {
  const track = document.getElementById(id+'-track');
  if (!track) return;
  expoState[id] = idx;
  track.style.transform = `translateX(-${idx*100}%)`;
  updateExpoDots(id, idx);
}
function updateExpoDots(id, idx) {
  const slider = document.getElementById(id+'-slider');
  if (!slider) return;
  slider.querySelectorAll('.expo-dot').forEach((d,i) => d.classList.toggle('active', i===idx));
}

/* ─── LETTER-BY-LETTER REVEAL FOR SECTION TITLES ────────── */
(function(){
  document.querySelectorAll('h2.section-title').forEach(h2 => {
    if(h2.classList.contains('letter-reveal')) return;
    h2.classList.add('letter-reveal');
    const text = h2.innerHTML;
    // Only wrap if it's plain text (no child HTML other than &amp; etc)
    const plainText = h2.textContent;
    let html = '';
    let delay = 0;
    for(let i = 0; i < plainText.length; i++){
      const ch = plainText[i];
      if(ch === ' '){ html += ' '; continue; }
      html += `<span class="letter" style="transition-delay:${delay}s">${ch}</span>`;
      delay += 0.04;
    }
    h2.innerHTML = html;
  });

  const titleObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if(e.isIntersecting) e.target.classList.add('visible');
    });
  }, {threshold: 0.3});
  document.querySelectorAll('.letter-reveal').forEach(el => titleObs.observe(el));
})();

/* ─── SECTION TAG LINE ANIMATION ────────────────────────── */
(function(){
  const tagObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if(e.isIntersecting) e.target.classList.add('line-in');
    });
  }, {threshold: 0.5});
  document.querySelectorAll('.section-tag').forEach(t => tagObs.observe(t));
})();

/* ─── PARTICLE BURST ON BUTTON CLICK ────────────────────── */
(function(){
  const colors = ['#38bdf8','#818cf8','#34d399','#f472b6','#fbbf24'];
  function burst(e){
    const btn = e.currentTarget;
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width/2;
    const cy = r.top + r.height/2;
    for(let i = 0; i < 18; i++){
      const p = document.createElement('div');
      const angle = (i/18)*Math.PI*2;
      const dist = 40 + Math.random()*60;
      const tx = Math.cos(angle)*dist;
      const ty = Math.sin(angle)*dist;
      const size = 3 + Math.random()*5;
      const color = colors[Math.floor(Math.random()*colors.length)];
      p.className = 'particle';
      p.style.cssText = `
        left:${cx}px; top:${cy}px;
        width:${size}px; height:${size}px;
        background:${color};
        --fly:translate(${tx}px,${ty}px);
        animation-duration:${0.5 + Math.random()*0.4}s;
      `;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }
  document.querySelectorAll('.btn-primary,.btn-secondary,.nav-cta,.form-submit').forEach(btn => {
    btn.addEventListener('click', burst);
  });
})();

/* ─── ENHANCED CURSOR RING PULSE ─────────────────────────── */
(function(){
  const ring = document.getElementById('cursor-ring');
  if(!ring) return;
  document.querySelectorAll('a,button,.proj-card,.skill-card,.expo-card,.contact-link').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('pulse'));
    el.addEventListener('mouseleave', () => ring.classList.remove('pulse'));
  });
})();

/* ─── 3D TILT ON PROJECT CARDS ───────────────────────────── */
(function(){
  document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x*10}deg) rotateX(${-y*8}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ─── SKILL BAR SHIMMER ON VISIBLE ───────────────────────── */
(function(){
  const barObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if(e.isIntersecting){
        // Animate width
        if(e.target.dataset.width) e.target.style.width = e.target.dataset.width + '%';
        setTimeout(() => e.target.classList.add('swept'), 400);
        barObs.unobserve(e.target);
      }
    });
  }, {threshold: 0.5});
  document.querySelectorAll('.skill-bar').forEach(b => barObs.observe(b));
})();

/* ─── TIMELINE DOTS PULSE ON SCROLL ─────────────────────── */
(function(){
  const tlObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if(e.isIntersecting) e.target.classList.add('in-view');
    });
  }, {threshold: 0.4});
  document.querySelectorAll('.tl-item').forEach(item => tlObs.observe(item));
})();

/* ─── CONTACT LINKS STAGGERED SLIDE-IN ───────────────────── */
(function(){
  const linkObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if(e.isIntersecting){
        const links = document.querySelectorAll('.contact-link');
        links.forEach((l, i) => {
          setTimeout(() => l.classList.add('link-in'), i * 120);
        });
        linkObs.disconnect();
      }
    });
  }, {threshold: 0.2});
  const cl = document.querySelector('.contact-links');
  if(cl) linkObs.observe(cl);
})();

/* ─── SCRAMBLE LINE2 TOO ─────────────────────────────────── */
if(line2){
  setTimeout(() => {
    const fx2 = new TextScramble(line2);
    fx2.setText('Diab');
  }, 900);
}
/* ─── DYNAMIC CONTENT FROM ADMIN PANEL ──────────────── */
(function() {

  /* ── INJECT EXTRA PROJECTS ── */
  function injectProjects() {
    const projects = JSON.parse(localStorage.getItem('az_extra_projects') || '[]');
    if (!projects.length) return;

    const grid = document.querySelector('.projects-grid') || document.querySelector('.proj-grid') || document.getElementById('projects');
    if (!grid) return;

    projects.forEach(p => {
      const card = document.createElement('div');
      card.className = 'proj-card reveal';
      card.setAttribute('data-tilt', '');

      const tagsHTML = (p.tags || []).map(t => `<span class="proj-tag">${t}</span>`).join('');
      const linkHTML = p.link ? `<a href="${p.link}" target="_blank" class="proj-arrow" style="text-decoration:none">↗</a>` : '<div class="proj-arrow">↗</div>';
      const githubHTML = p.github ? `<a href="${p.github}" target="_blank" style="font-family:var(--font-m);font-size:.7rem;color:var(--muted);text-decoration:none;margin-top:8px;display:inline-block">⌥ GitHub</a>` : '';

      card.innerHTML = `
        <div class="proj-num">${p.num} — ${p.category}</div>
        <div class="proj-tags">${tagsHTML}</div>
        <div class="proj-title">${p.title}</div>
        <p class="proj-desc">${p.desc}</p>
        ${githubHTML}
        ${linkHTML}
      `;

      grid.appendChild(card);

      // Apply scroll reveal
      if (window._revealObs) window._revealObs.observe(card);

      // Apply spotlight effect
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--sx', x + 'px');
        card.style.setProperty('--sy', y + 'px');
        card.style.background = `radial-gradient(300px circle at ${x}px ${y}px, rgba(56,189,248,.07), rgba(6,15,30,.9) 50%)`;
      });
      card.addEventListener('mouseleave', () => { card.style.background = ''; });

      // 3D Tilt
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${x*10}deg) rotateX(${-y*8}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ── INJECT EXTRA EXHIBITIONS ── */
  function injectExhibitions() {
    const expos = JSON.parse(localStorage.getItem('az_extra_exhibitions') || '[]');
    if (!expos.length) return;

    const grid = document.querySelector('.expo-grid') || document.getElementById('exhibitions');
    if (!grid) return;

    expos.forEach((e, idx) => {
      const card = document.createElement('div');
      card.className = 'expo-card reveal';
      const expoId = 'dynamic-expo-' + e.id;

      const imgHTML = e.img
        ? `<img src="${e.img}" alt="${e.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" />`
        : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:3rem;background:rgba(56,189,248,.05)">${e.badge.split(' ')[0]}</div>`;

      card.innerHTML = `
        <div class="expo-slider" id="${expoId}-slider">
          <div class="expo-slider-track" id="${expoId}-track" style="display:flex;width:100%;height:100%;transition:transform .4s ease">
            ${imgHTML}
          </div>
          <div class="expo-slider-overlay">
            <div class="expo-badge">${e.badge}</div>
            <div class="expo-title">${e.name}</div>
            <div class="expo-meta">
              <span>📍 ${e.location}</span>
              <span>📅 ${e.year}</span>
            </div>
          </div>
        </div>
        <div class="expo-body">
          <p class="expo-desc">${e.desc}</p>
        </div>
      `;

      grid.appendChild(card);

      if (window._revealObs) window._revealObs.observe(card);

      // Spotlight
      card.addEventListener('mousemove', ev => {
        const r = card.getBoundingClientRect();
        const x = ev.clientX - r.left, y = ev.clientY - r.top;
        card.style.background = `radial-gradient(300px circle at ${x}px ${y}px, rgba(56,189,248,.07), rgba(6,15,30,.9) 50%)`;
      });
      card.addEventListener('mouseleave', () => { card.style.background = ''; });
    });
  }

  /* ── expose reveal observer so injected cards can use it ── */
  const _origReveals = document.querySelectorAll('.reveal');
  const _obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: .12 });
  window._revealObs = _obs;
  _origReveals.forEach(el => _obs.observe(el));

  /* ── RUN after DOM is ready ── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { injectProjects(); injectExhibitions(); });
  } else {
    injectProjects();
    injectExhibitions();
  }

})();
