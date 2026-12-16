// Neat ribbon preset, shared by the home and About introductions.
(()=>{
  const ref=document.getElementById('ribbon'), control=document.querySelector('.motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const shared=!!document.getElementById('converge');
  const about=ref.closest('.ahero')!==null;
  const palette=about
    ? ['#C8BEDB','#E5C9D1','#E8D7BF','#F7F5F2']
    : ['#B8CCE3','#A7B5D8','#CEC4DF','#F5F2EC'];
  const config={
    colors:palette.map(color=>({color,enabled:true})),
    speed:about ? 0.8 : 1,horizontalPressure:3,verticalPressure:3,waveFrequencyX:1.5,waveFrequencyY:2,waveAmplitude:4,
    secondaryWaveEnabled:false,secondaryWaveFrequencyX:3,secondaryWaveFrequencyY:3,secondaryWaveAmplitude:5,secondaryWaveSpeed:.6,secondaryWaveAngle:1,
    shadows:2,highlights:0,colorBrightness:.9,colorSaturation:-3,wireframe:false,antialias:false,colorBlending:5,
    backgroundColor:palette[0],backgroundAlpha:1,grainScale:0,grainSparsity:0,grainIntensity:0,grainSpeed:0,resolution:.4,
    yOffset:13347,yOffsetWaveMultiplier:1,yOffsetColorMultiplier:4.8,yOffsetFlowMultiplier:5.3,
    flowDistortionA:3.7,flowDistortionB:.8,flowScale:1.6,flowEase:.2,flowEnabled:true,
    enableProceduralTexture:false,transparentTextureVoid:true,textureMode:'bitmap',bakeEdgeSoftness:1,textureVoidLikelihood:.29,
    textureVoidWidthMin:120,textureVoidWidthMax:420,textureBandDensity:2.9,textureColorBlending:.06,textureSeed:536,textureEase:.93,
    proceduralBackgroundColor:'#775454',textureShapeTriangles:48,textureShapeCircles:15,textureShapeBars:15,textureShapeSquiggles:27,
    domainWarpEnabled:true,domainWarpIntensity:.1,domainWarpScale:2.4,vignetteIntensity:.2,vignetteRadius:.55,
    fresnelEnabled:false,fresnelPower:2.7,fresnelIntensity:1.3,fresnelColor:'#F7E7CE',
    iridescenceEnabled:false,iridescenceIntensity:.5,iridescenceSpeed:1,prismEdgeEnabled:false,prismEdgeIntensity:.5,prismEdgeThinness:3,
    prismEdgeSpread:1,prismEdgeSpeed:.5,prismEdgeRipple:1,bloomIntensity:1.2,bloomThreshold:.6,chromaticAberration:5,
    shapeType:'ribbon',shapeRotationX:.348,shapeRotationY:-26.783,shapeRotationZ:-.29,shapeAutoRotateSpeedX:0,shapeAutoRotateSpeedY:0,
    sphereRadius:15,torusRadius:15,torusTube:5,cylinderRadius:10,cylinderHeight:40,planeBend:2.3,planeTwist:-2.9,
    silhouetteFade:.83,cylinderFade:.08,ribbonFade:.31,flatShading:false,cameraLock:false,cameraX:0,cameraY:0,cameraZ:0,
    cameraRotationX:-.007,cameraRotationY:-.238,cameraRotationZ:0,cameraZoom:1
  };
  let gradient, paused=false, visible=true;
  try{
    gradient=new window.neat.NeatGradient({...config,ref,speed:reduce.matches?0:config.speed});
  }catch{if(!shared)control.hidden=true;ref.hidden=true;return}
  // Keep a stable render cadence. Only About responds to scroll velocity.
  let running=false,frame=0,boost=0,target=0,previousY=scrollY,lastScroll=0,lastFrame=0;
  function easeSpeed(now){
    const dt=Math.max(0,Math.min(64,now-lastFrame));
    lastFrame=now;
    if(now-lastScroll>85)target=0;
    const duration=target>boost?90:340;
    boost+=(target-boost)*(1-Math.exp(-dt/duration));
    if(!target&&boost<0.01)boost=0;
    gradient.speed=config.speed+boost;
    frame=target||boost?requestAnimationFrame(easeSpeed):0;
  }
  if(about)window.addEventListener('scroll',()=>{
    const now=performance.now(),distance=Math.abs(scrollY-previousY);
    previousY=scrollY;
    if(!running||!distance)return;
    const elapsed=Math.max(8,Math.min(50,now-lastScroll));
    lastScroll=now;
    target=Math.min(1.5,distance/elapsed*1.2);
    if(!frame){
      lastFrame=now;
      frame=requestAnimationFrame(easeSpeed);
    }
  },{passive:true});
  function sync(){
    running=visible&&!paused&&!reduce.matches&&!document.hidden&&!document.querySelector('dialog[open]');
    if(!running){
      cancelAnimationFrame(frame);
      frame=boost=target=0;
    }
    gradient.speed=running?config.speed+boost:0;
    if(shared)return;
    control.hidden=reduce.matches;
    control.textContent=paused?'Resume animation':'Pause animation';
  }
  control.addEventListener('click',()=>{paused=!paused;sync()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(ref);
  document.querySelectorAll('dialog').forEach(d=>new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  sync();
})();
