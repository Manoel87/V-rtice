/* ===== CONSTANTES ===== */
const WPP='5581920026595';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
// versão curta para os cards de resultado (evita estourar a largura no celular)
const brlS=v=>v>=1e6?'R$ '+(v/1e6).toFixed(1).replace('.',',')+' mi':brl(v);

/* ===== MENU MOBILE (hambúrguer acessível, abaixo de 992px) ===== */
const nav=$('#nav'),burger=$('#burger');
function setMenu(open){
  nav.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open);
  burger.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
}
burger.addEventListener('click',e=>{e.stopPropagation();setMenu(!nav.classList.contains('open'))});
// fecha ao clicar em qualquer link âncora da página ou fora do menu
document.addEventListener('click',e=>{
  if(!nav.classList.contains('open'))return;
  if(e.target.closest('a[href^="#"]')||!e.target.closest('#nav,#burger'))setMenu(false);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);burger.focus()}});
window.matchMedia('(min-width:992px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});

/* ===== ANIMAÇÕES DE ENTRADA + CONTADORES ===== */
function count(el){
  const end=parseFloat(el.dataset.n),dec=+el.dataset.dec||0,pre=el.dataset.pre||'',suf=el.dataset.suf||'',t0=performance.now();
  (function f(t){const p=Math.min((t-t0)/1600,1),e=1-Math.pow(1-p,3);
    el.textContent=pre+(end*e).toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;
    if(p<1)requestAnimationFrame(f)})(t0);
}
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.querySelectorAll('[data-n]').forEach(count);
  io.unobserve(e.target);
}),{threshold:.25});
$$('.stat').forEach(el=>io.observe(el));

/* ===== SIMULADOR ===== */
const perfil={Residencial:{tar:1.0,custo:4300},Comercial:{tar:0.9,custo:4000},Industrial:{tar:0.7,custo:3600},Rural:{tar:0.85,custo:3900}};
let tipo='Residencial',sim={};
function calcula(){
  const conta=+$('#conta').value,p=perfil[tipo];
  const kwh=conta/p.tar;                    // consumo mensal estimado
  const kwp=kwh/130;                        // ~130 kWh/kWp/mês em PE
  const eco=conta*0.9*12;                   // 90% de economia (taxa mínima)
  const invest=kwp*p.custo;
  let total=0,acum=0,payback=null;
  for(let a=1;a<=25;a++){
    const ganho=eco*Math.pow(1.05,a-1)*Math.pow(0.995,a-1);
    total+=ganho;acum+=ganho;
    if(payback===null&&acum>=invest)payback=a-1+(invest-(acum-ganho))/ganho;
  }
  sim={conta,tipo,eco,total,kwp,payback:payback||25};
  $('#contaOut').textContent=brl(conta);
  const rg=$('#conta');rg.style.setProperty('--p',((conta-rg.min)/(rg.max-rg.min)*100)+'%'); // preenchimento da barra
  $('#rAno').textContent=brlS(eco);
  $('#r25').textContent=brlS(total);
  $('#rKwp').textContent=kwp.toFixed(1).replace('.',',')+' kWp';
  $('#rPay').textContent=sim.payback.toFixed(1).replace('.',',')+' anos';
}
$('#conta').oninput=calcula;
$$('#types button').forEach(b=>b.onclick=()=>{$$('#types button').forEach(x=>x.classList.remove('on'));b.classList.add('on');tipo=b.dataset.t;calcula()});
$('#simWpp').onclick=()=>{
  const m=`Olá, Vértice! Fiz a simulação no site:\n• Imóvel: ${sim.tipo}\n• Conta média: ${brl(sim.conta)}\n• Potência estimada: ${sim.kwp.toFixed(1)} kWp\n• Economia anual: ${brl(sim.eco)}\n• Economia em 25 anos: ${brl(sim.total)}\n• Payback: ${sim.payback.toFixed(1)} anos\nGostaria de receber o estudo detalhado.`;
  window.open(`https://wa.me/${WPP}?text=${encodeURIComponent(m)}`,'_blank','noopener');
};
calcula();

/* ===== ABAS ===== */
$$('#tabs button').forEach(b=>b.onclick=()=>{
  $$('#tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  $$('.panel').forEach((p,i)=>p.classList.toggle('on',i==b.dataset.p));
});

/* ===== FILTRO DO PORTFÓLIO ===== */
$$('#filters button').forEach(b=>b.onclick=()=>{
  $$('#filters button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  $$('#proj .card').forEach(c=>c.classList.toggle('hide',b.dataset.f!=='all'&&c.dataset.c!==b.dataset.f));
});


/* ===== FORMULÁRIO ===== */
$('#tel').addEventListener('input',e=>{
  let v=e.target.value.replace(/\D/g,'').slice(0,11);
  v=v.replace(/^(\d{0,2})/,'($1').replace(/^\((\d{2})(\d)/,'($1) $2').replace(/(\d{5})(\d{1,4})$/,'$1-$2');
  e.target.value=v.length<=3&&v.length?v:v;
});
$('#fatura').onchange=e=>{$('#fname').textContent=e.target.files[0]?e.target.files[0].name:'Anexar foto ou PDF da conta de luz'};
$('#form').onsubmit=e=>{
  e.preventDefault();
  const n=$('#nome').value.trim(),t=$('#tel').value,c=$('#cidade').value.trim(),v=$('#valor').value;
  if(!n||t.replace(/\D/g,'').length<10||!c||!v){$('#err').textContent='Preencha nome, WhatsApp válido, cidade e valor da conta.';return}
  $('#err').textContent='';
  const anexo=$('#fatura').files[0]?'\n(Tenho a fatura para enviar por aqui.)':'';
  const m=`Olá, Vértice! Sou ${n}, de ${c}. Minha conta de luz é de ${brl(+v)}. WhatsApp: ${t}. Quero uma análise gratuita.${anexo}`;
  $('#okWpp').href=`https://wa.me/${WPP}?text=${encodeURIComponent(m)}`;
  $('#form').style.display='none';$('#ok').style.display='block';$('#ok').scrollIntoView({behavior:'smooth',block:'center'});
};

/* ===== LGPD E COOKIES ===== */
$('#lgpd').onclick=e=>{e.preventDefault();$('#modal').classList.add('on')};
$('#closeM').onclick=()=>$('#modal').classList.remove('on');
$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').classList.remove('on')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal').classList.remove('on')});
let aceito=false;try{aceito=sessionStorage.getItem('ck')}catch(_){}
if(!aceito)$('#cookies').style.display='block';
$('#okC').onclick=()=>{$('#cookies').style.display='none';try{sessionStorage.setItem('ck','1')}catch(_){}};

/* ===== FAQ: acordeão + filtro por categoria ===== */
const faqItems=$$('.faq-item');
faqItems.forEach(it=>{
  const b=it.querySelector('.faq-q');
  b.addEventListener('click',()=>{
    const abrir=!it.classList.contains('open');
    it.classList.toggle('open',abrir);
    b.setAttribute('aria-expanded',abrir);
  });
});
$$('#faqFilters button').forEach(btn=>btn.addEventListener('click',()=>{
  $$('#faqFilters button').forEach(x=>x.classList.remove('on'));
  btn.classList.add('on');
  const f=btn.dataset.f;
  faqItems.forEach(it=>{
    const mostrar=f==='all'||it.dataset.cat===f;
    if(mostrar){
      const estavaOculto=it.hidden;
      it.hidden=false;
      if(estavaOculto)it.classList.add('fade');
      requestAnimationFrame(()=>requestAnimationFrame(()=>it.classList.remove('fade')));
    }else if(!it.hidden){
      it.classList.add('fade');
      setTimeout(()=>{if(it.classList.contains('fade'))it.hidden=true},250);
    }
  });
}));