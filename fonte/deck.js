(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const stage=$('#stage'), telas=$$('.tela'), wipe=$('#wipe'), prog=$('#prog i'), cont=$('#cont'), capTxt=$('#capTxt');
  // ?pdf=1: cada tela já no estado final, sem transição nem temporizador (usado para gerar o PDF)
  const modoPdf=new URLSearchParams(location.search).has('pdf');
  if(modoPdf)document.documentElement.classList.add('pdf');
  // no PDF, a tela com botões vira uma página por botão (o gerador clica cada um): fica o layout da tela, não o resumo
  if(modoPdf)telas.forEach(t=>{if(t.dataset.estados)t.classList.add('estados');});
  const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches||modoPdf;
  let atual=0, escalaAtual=1, emTransicao=false, pendente=null;
  const total=telas.length, dd=n=>String(n).padStart(2,'0');
  const autos={};let autoAtivos=[];

  /* miolo: o conteúdo de cada tela encolhe por igual, centralizado; o que tem a classe sangra fica na tela inteira */
  telas.forEach(t=>{
    const m=document.createElement('div');m.className='miolo';
    [...t.childNodes].forEach(n=>{if(!(n.nodeType===1&&n.classList.contains('sangra')))m.appendChild(n);});
    t.appendChild(m);
  });
  // sequência: cada filho ganha a sua posição para entrar um depois do outro
  $$('[data-seq]').forEach(p=>[...p.children].forEach((c,i)=>c.style.setProperty('--i',i)));

  /* palco */
  function escala(){escalaAtual=Math.min(innerWidth/1600,innerHeight/900);stage.style.transform='scale('+escalaAtual+')';}
  addEventListener('resize',escala);escala();

  /* contadores */
  function contar(el){
    const alvo=parseFloat(el.dataset.conta),casas=+el.dataset.casas||0,t0=performance.now(),dur=1300;
    const fmt=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:casas,maximumFractionDigits:casas});
    if(reduz){el.textContent=fmt.format(alvo);return;}
    (function passo(t){const p=Math.min(1,(t-t0)/dur),v=alvo*(1-Math.pow(1-p,3));el.textContent=fmt.format(v);if(p<1)requestAnimationFrame(passo);})(t0);
  }

  /* navegação */
  const aoEntrar={};
  function aplicar(n){
    telas[atual].querySelectorAll('video').forEach(v=>v.pause());
    pararAutos();
    telas[atual].classList.remove('ativa');
    atual=n;const t=telas[n];
    t.classList.add('ativa');
    stage.className='t-'+({claro:'claro',claro2:'claro',escuro:'escuro',lime:'lime',foto:'foto'}[t.dataset.tema]||'escuro')+(n===0?' capa':'');
    capTxt.textContent=t.dataset.cap||'';
    prog.style.width=((n+1)/total*100)+'%';
    cont.textContent=dd(n+1)+' / '+dd(total);
    $('#ant').disabled=n===0;$('#prox').disabled=n===total-1;
    t.querySelectorAll('[data-conta]').forEach(contar);
    $$('#sumLista button').forEach(b=>b.classList.toggle('atual',+b.dataset.i===n));
    history.replaceState(null,'','#'+(n+1));
    const fn=aoEntrar[t.classList[1]];if(fn)fn(t);
    iniciarAutos(t);
  }
  function ir(n){
    n=Math.max(0,Math.min(total-1,n));
    if(emTransicao){pendente=n;return;}
    if(n===atual)return;
    if(reduz||!wipe.animate){aplicar(n);return;}
    const dir=n>atual?1:-1, paraLime=telas[n].dataset.tema==='lime';
    wipe.classList.toggle('ink',paraLime);
    wipe.querySelector('img').src=paraLime?'assets/75lab-lime.png':'assets/75lab-black.png';
    const de=dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)', meio='inset(0 0 0 0)', para=dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)';
    emTransicao=true;
    const ease='cubic-bezier(.7,0,.3,1)';
    // se a aba fica em segundo plano a animação para no meio: o relógio garante que a troca termina
    const uma=f=>{let feito=false;return()=>{if(!feito){feito=true;f();}};};
    const sai=uma(()=>{emTransicao=false;if(pendente!==null){const p=pendente;pendente=null;ir(p);}});
    const entra=uma(()=>{
      aplicar(n);
      const b=wipe.animate([{clipPath:meio},{clipPath:para}],{duration:420,easing:ease,fill:'forwards'});
      b.onfinish=sai;setTimeout(()=>{b.finish();sai();},900);
    });
    const a=wipe.animate([{clipPath:de},{clipPath:meio}],{duration:360,easing:ease,fill:'forwards'});
    a.onfinish=entra;setTimeout(()=>{a.finish();entra();},800);
  }
  addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1),10);if(!isNaN(n))ir(n-1);});
  $('#ant').addEventListener('click',e=>{e.stopPropagation();ir(atual-1);});
  $('#prox').addEventListener('click',e=>{e.stopPropagation();ir(atual+1);});
  // data-ir aponta para o id da tela (ou o número dela, contado de 1)
  const indice=v=>/^\d+$/.test(v)?+v-1:telas.findIndex(t=>t.id===v);
  $$('[data-ir]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();ir(indice(b.dataset.ir));}));

  /* sumário agrupado por capítulo */
  const sum=$('#sumario'), lista=$('#sumLista');
  let capAnt='';
  telas.forEach((t,i)=>{
    const c=(t.dataset.cap||'').match(/^\((\d+)\) (.*)$/);
    if(c&&c[1]!==capAnt){capAnt=c[1];const h=document.createElement('li');h.className='cap-s';h.textContent=c[1]+' · '+c[2];lista.appendChild(h);}
    if(t.classList.contains('s-cap'))return;
    const li=document.createElement('li'), b=document.createElement('button');
    b.innerHTML='<b>'+dd(i+1)+'</b>';b.append(t.dataset.titulo);b.dataset.cursor='Ir';b.dataset.i=i;
    b.addEventListener('click',e=>{e.stopPropagation();fecharSum();setTimeout(()=>ir(i),60);});
    li.appendChild(b);lista.appendChild(li);
  });
  function abrirSum(){sum.classList.add('aberto');}
  function fecharSum(){sum.classList.remove('aberto');}
  $$('[data-sumario]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();abrirSum();}));
  $('.fechar',sum).addEventListener('click',e=>{e.stopPropagation();fecharSum();});

  /* teclado, clique e toque */
  addEventListener('keydown',e=>{
    if(e.target.matches&&e.target.matches('input'))return;
    if(caixa.classList.contains('aberta')){if(e.key==='Escape')fecharCaixa();return;}
    if(sum.classList.contains('aberto')){if(e.key==='Escape')fecharSum();return;}
    if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();ir(atual+1);}
    else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();ir(atual-1);}
    else if(e.key==='Home')ir(0);else if(e.key==='End')ir(total-1);
    else if(e.key==='m'||e.key==='M')sum.classList.contains('aberto')?fecharSum():abrirSum();
  });
  const INTERATIVO='a,button,input,label,.amplia,[data-cursor],#sumario,.ct,model-viewer,.celular,.dentro li,.trilha-cap span';
  $('#wrap').addEventListener('click',e=>{
    if(e.target.closest(INTERATIVO))return;
    if(sum.classList.contains('aberto'))return;
    ir(e.clientX>innerWidth/2?atual+1:atual-1);
  });
  let x0=null,y0=null;
  addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
  addEventListener('touchend',e=>{
    if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)&&!e.target.closest('model-viewer,input,label'))ir(dx<0?atual+1:atual-1);x0=null;
  });

  /* lightbox */
  const caixa=$('#caixa');
  function fecharCaixa(){caixa.classList.remove('aberta');}
  function abrirCaixa(src,leg){$('#cxImg').src=src;$('#cxTxt').textContent=leg||'';caixa.classList.add('aberta');}
  $$('[data-amplia]').forEach(el=>el.addEventListener('click',e=>{
    e.stopPropagation();$('#cxImg').src=el.dataset.amplia;$('#cxTxt').textContent=el.dataset.legenda||'';caixa.classList.add('aberta');
  }));
  caixa.addEventListener('click',e=>{if(e.target===caixa||e.target.closest('.fechar'))fecharCaixa();});

  /* cursor em dois tons e luz que segue o mouse */
  const cur=$('#cursor'),anel=$('#anel'),anelTxt=$('#anelTxt');
  let mx=innerWidth/2,my=innerHeight/2,ax=mx,ay=my;
  addEventListener('mousemove',e=>{
    document.body.classList.add('tem-mouse');mx=e.clientX;my=e.clientY;
    cur.style.transform='translate('+mx+'px,'+my+'px)';
    const alvo=e.target.closest('[data-cursor],a,button,.amplia');
    anel.classList.toggle('sobre',!!alvo);
    anelTxt.textContent=alvo?(alvo.dataset.cursor||'Ir'):'';
    const r=stage.getBoundingClientRect();
    stage.style.setProperty('--mx',((mx-r.left)/escalaAtual)+'px');stage.style.setProperty('--my',((my-r.top)/escalaAtual)+'px');
  },{passive:true});
  (function segue(){ax+=(mx-ax)*.2;ay+=(my-ay)*.2;anel.style.transform='translate('+ax+'px,'+ay+'px)';requestAnimationFrame(segue);})();
  addEventListener('mousedown',()=>document.body.classList.add('clicou'));
  addEventListener('mouseup',()=>document.body.classList.remove('clicou'));
  addEventListener('touchstart',()=>document.body.classList.remove('tem-mouse'),{passive:true});
  $('#verAssim').addEventListener('click',()=>document.body.classList.add('forcar'));

  /* capas de capítulo: trilha e itens levam à tela */
  telas.filter(t=>t.classList.contains('s-cap')).forEach(c=>{
    const n=c.dataset.capitulo,i0=telas.indexOf(c);
    c.querySelectorAll('.trilha-cap span').forEach(s=>{
      s.classList.toggle('on',s.dataset.c===n);s.classList.toggle('feito',s.dataset.c<n);s.dataset.cursor='Ir';
      s.addEventListener('click',e=>{e.stopPropagation();const alvo=telas.findIndex(t=>(t.dataset.cap||'').startsWith('('+s.dataset.c+')'));if(alvo>=0)ir(alvo);});
    });
    c.querySelectorAll('.dentro li').forEach((li,k)=>{li.dataset.cursor='Ir';li.addEventListener('click',e=>{e.stopPropagation();ir(i0+1+k);});});
  });

  /* (04) como funciona o mês: cada etapa mostra a tela real do Ariuno */
  (function(){
    const bs=$$('.s-mes .abas-m button'),ims=$$('.s-mes .quadro-m img'),url=$('#mesUrl');
    bs.forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();bs.forEach(x=>x.classList.toggle('on',x===b));ims.forEach(m=>{const on=m.dataset.a===b.dataset.a;m.classList.toggle('on',on);if(on)url.textContent=m.dataset.url;});}));
    roteiro('s-mes',{itens:()=>bs,texto:k=>bs[k].textContent,extra:2500});
  })();

  /* (03) qual é o seu plano: a demanda vira horas, e as horas viram o custo do mês em cada plano */
  (function(){
    const ins=$$('.s-qual input[type=range]'),num=new Intl.NumberFormat('pt-BR');
    const brl=v=>'R$ '+num.format(Math.round(v));
    // mensal, horas incluídas, hora excedente (no Livre, toda hora é cobrada a R$ 220)
    const PLANOS=[
      {l:'L',nome:'Livre',mensal:0,horas:0,exc:220},
      {l:'P',nome:'Pulso',mensal:12900,horas:80,exc:185},
      {l:'M',nome:'Motor',mensal:24900,horas:180,exc:160},
      {l:'G',nome:'Escala',mensal:39900,horas:320,exc:140}
    ];
    const custo=(p,h)=>p.mensal+Math.max(0,h-p.horas)*p.exc;
    const linhas=$$('#qPlanos>div'),bloco=$('.s-qual .pac-q');
    let ultimo='';
    function calc(){
      let h=0;
      ins.forEach((inp,k)=>{
        const v=+inp.value;h+=v*parseFloat(inp.dataset.h);
        $('#qv'+k).textContent=v;
        inp.style.setProperty('--p',(v-inp.min)/(inp.max-inp.min)*100+'%');
      });
      h=Math.round(h*1.1);
      $('#qHoras').textContent=num.format(h)+' h';
      const cs=PLANOS.map(p=>custo(p,h)),max=Math.max(...cs,1);
      // o mais barato; no empate, o plano de cima (mais horas e prioridade pelo mesmo preço)
      let k=0;cs.forEach((c,i)=>{if(c<=cs[k])k=i;});
      linhas.forEach((d,i)=>{
        d.classList.toggle('on',i===k);
        d.querySelector('.bar i').style.setProperty('--w',(cs[i]/max*100)+'%');
        d.querySelector('em').textContent=brl(cs[i]);
        d.querySelector('small').textContent=h?brl(cs[i]/h)+'/h':'—';
      });
      const p=PLANOS[k];
      $('#qLetra').textContent=p.l;
      $('#qNome').textContent=p.nome+' · '+brl(cs[k])+' no mês';
      let txt;
      if(h===0)txt='Mova as barras para estimar a demanda do mês.';
      else if(p.l==='L')txt='Sem mensalidade: cada job é orçado em horas. Acima de 59 h no mês, o P passa a sair mais barato.';
      else{
        const ant=cs[k-1],econ=ant-cs[k];
        txt='Economia de '+brl(econ)+' por mês contra o '+PLANOS[k-1].nome+(p.horas>h?', com folga de '+num.format(p.horas-h)+' h para urgências.':'.');
        if(p.l==='G'&&h>320)txt='Acima de 320 h por mês, o G vira fee sob medida, com squad e horas desenhados para a operação.';
      }
      $('#qTxt').textContent=txt;
      if(p.l!==ultimo){ultimo=p.l;bloco.classList.toggle('troca',false);void bloco.offsetWidth;bloco.classList.add('troca');}
    }
    ins.forEach(inp=>{
      inp.addEventListener('input',calc);
      ['click','pointerdown','touchstart'].forEach(ev=>inp.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
    });
    calc();
  })();

  /* temporizador: os botões abrem sozinhos, um de cada vez, com tempo para ler;
     o primeiro clique de verdade da pessoa na tela para tudo até ela sair e voltar */
  function roteiro(cls,cfg){(autos[cls]=autos[cls]||[]).push(cfg);}
  const leitura=txt=>Math.max(4500,Math.min(12000,3000+String(txt||'').replace(/\s+/g,' ').trim().length*45));
  function pararAutos(){autoAtivos.forEach(clearTimeout);autoAtivos=[];$$('.relogio-auto').forEach(r=>r.remove());}
  function iniciarAutos(t){
    if(modoPdf)return;
    (autos[t.classList[1]]||[]).forEach(cfg=>{
      const itens=cfg.itens(),n=itens.length;if(!n)return;
      const ms=k=>leitura(cfg.texto?cfg.texto(k):itens[k].textContent)+(cfg.extra||0);
      let i=Math.max(0,itens.findIndex(x=>x.matches('.on')||x.parentElement.classList.contains('on')));
      function relogio(k,dur){
        $$('.relogio-auto',t).forEach(r=>r.remove());
        const r=document.createElement('i');r.className='relogio-auto';itens[k].appendChild(r);
        r.style.transitionDuration=dur+'ms';void r.offsetWidth;r.classList.add('corre');
      }
      function passo(){i=(i+1)%n;itens[i].click();const d=ms(i);relogio(i,d);autoAtivos.push(setTimeout(passo,d));}
      const d=ms(i);relogio(i,d);autoAtivos.push(setTimeout(passo,d));
    });
  }
  stage.addEventListener('pointerdown',e=>{if(e.isTrusted&&e.target.closest('.tela.ativa'))pararAutos();},true);

  /* início */
  const h=parseInt(location.hash.slice(1),10);
  const n0=isNaN(h)?0:Math.max(0,Math.min(total-1,h-1));
  telas.forEach(t=>t.classList.remove('ativa'));
  atual=n0===0?1:0;aplicar(n0);
  telas.forEach((t,i)=>{if(i!==n0)t.classList.remove('ativa');});
})();
