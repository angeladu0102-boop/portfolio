// Each frame specifies a source crop in the original screenshot's pixels.
(()=>{
  const reel=document.querySelector('#reel'), get=s=>reel.querySelector(s);
  const scenes=[
    ['register','01 / Inventory','See every tool.','Spot unapproved AI use across teams.',86,145,1320],
    ['details','02 / Data','What goes in?','Copilot handles internal files and employee data.',62,222,880],
    ['01-medium-assessment','03 / Assessment','Medium risk.','Overshared files can surface in a search.',132,280,754],
    ['01-medium-assessment','04 / Controls','Follow the evidence.','Trace safeguards to NIST and the EU AI Act.',132,581,744],
    ['02-reviewer-reason','05 / Human review','Who sees the recap?','A reviewer flags the risk to employees.',101,104,846],
    ['03-saved-override','06 / Override','Medium → High','Both ratings stay visible, along with the reason.',104,225,874],
    ['updated','07 / Follow-up','Keep the decision in view.','The register shows the override and the next review date.',26,0,919]
  ];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0, running=false, elapsed=0, start=0, frame=0;
  const shots=scenes.map(([file,,,alt])=>{
    const img=new Image();img.alt=alt;img.dataset.src='gf-'+file+'.png';return img;
  });
  const controls=scenes.map((s,i)=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label',s[1]);button.onclick=()=>display(i);
    get('.reel-track').append(button);return button;
  });
  function display(i){
    index=i; elapsed=0; start=performance.now();
    const [,label,title,caption,x,y,w]=scenes[i], img=shots[i];
    get('.reel-kicker').textContent=label;
    get('h2').textContent=title;get('p').textContent=caption;
    function fit(){
      img.style.width=100*img.naturalWidth/w+'%';
      img.style.left=-100*x/w+'%';img.style.top=-160*y/w+'%';
    }
    img.onload=fit;if(img.naturalWidth)fit();
    get('.reel-view').replaceChildren(img);
    controls.forEach((btn,j)=>{
      btn.setAttribute('aria-current',j===i?'step':'false');
      btn.style.setProperty('--progress',j<i?'100%':'0%');
    });
    get('[data-back]').disabled=i===0;get('[data-forward]').disabled=i===scenes.length-1;
    get('[data-play]').textContent=running?'Pause':'Play';
  }
  function tick(now){
    if(!running)return;
    const t=elapsed+now-start;
    controls[index].style.setProperty('--progress',Math.min(100,t/40)+'%');
    if(t>=4000){
      if(index===scenes.length-1){running=false;elapsed=4000;get('[data-play]').textContent='Replay';return}
      display(index+1);
    }
    frame=requestAnimationFrame(tick);
  }
  function toggle(){
    if(running){elapsed+=performance.now()-start;running=false;cancelAnimationFrame(frame);get('[data-play]').textContent='Play';return}
    if(elapsed>=4000)display(0);
    running=true;start=performance.now();get('[data-play]').textContent='Pause';frame=requestAnimationFrame(tick);
  }
  document.querySelectorAll('.play-demo').forEach(b=>b.onclick=()=>{
    shots.forEach(img=>{if(!img.src)img.src=img.dataset.src});
    reel.showModal();display(0);if(!reduced.matches)toggle();
  });
  get('[data-play]').onclick=toggle;
  get('[data-exit]').onclick=()=>reel.close();
  get('[data-back]').onclick=()=>display(index-1);
  get('[data-forward]').onclick=()=>display(index+1);
  reel.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='ArrowRight'&&index<scenes.length-1)display(index+1);
    if(e.key==='ArrowLeft'&&index>0)display(index-1);
  };
  reel.onclose=()=>{running=false;cancelAnimationFrame(frame)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)toggle()});
  reduced.addEventListener('change',()=>{if(reduced.matches&&running)toggle()});
})();
