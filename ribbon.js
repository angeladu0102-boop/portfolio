// Neat ribbon preset, shared by the home and About introductions.
(()=>{
  const ref=document.getElementById('converge'), control=document.querySelector('.motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const config={
    colors:['#167CB3','#CB9854','#CE96CE','#E0115F','#FFFFFF','#000000'].map((color,i)=>({color,enabled:i<4})),
    speed:2.5,horizontalPressure:5,verticalPressure:5,waveFrequencyX:2,waveFrequencyY:3,waveAmplitude:6,
    secondaryWaveEnabled:false,secondaryWaveFrequencyX:3,secondaryWaveFrequencyY:3,secondaryWaveAmplitude:5,secondaryWaveSpeed:.6,secondaryWaveAngle:1,
    shadows:2,highlights:0,colorBrightness:.9,colorSaturation:-3,wireframe:false,antialias:false,colorBlending:5,
    backgroundColor:'#A1A4B7',backgroundAlpha:1,grainScale:0,grainSparsity:0,grainIntensity:0,grainSpeed:0,resolution:.4,
    yOffset:13347,yOffsetWaveMultiplier:1,yOffsetColorMultiplier:4.8,yOffsetFlowMultiplier:5.3,
    flowDistortionA:3.7,flowDistortionB:.8,flowScale:1.6,flowEase:.32,flowEnabled:true,
    enableProceduralTexture:false,transparentTextureVoid:true,textureMode:'bitmap',bakeEdgeSoftness:1,textureVoidLikelihood:.29,
    textureVoidWidthMin:120,textureVoidWidthMax:420,textureBandDensity:2.9,textureColorBlending:.06,textureSeed:536,textureEase:.93,
    proceduralBackgroundColor:'#775454',textureShapeTriangles:48,textureShapeCircles:15,textureShapeBars:15,textureShapeSquiggles:27,
    domainWarpEnabled:true,domainWarpIntensity:.1,domainWarpScale:2.4,vignetteIntensity:.45,vignetteRadius:.55,
    fresnelEnabled:false,fresnelPower:2.7,fresnelIntensity:1.3,fresnelColor:'#F7E7CE',
    iridescenceEnabled:false,iridescenceIntensity:.5,iridescenceSpeed:1,prismEdgeEnabled:false,prismEdgeIntensity:.5,prismEdgeThinness:3,
    prismEdgeSpread:1,prismEdgeSpeed:.5,prismEdgeRipple:1,bloomIntensity:1.9,bloomThreshold:.6,chromaticAberration:17,
    shapeType:'ribbon',shapeRotationX:.348,shapeRotationY:-26.783,shapeRotationZ:-.29,shapeAutoRotateSpeedX:0,shapeAutoRotateSpeedY:0,
    sphereRadius:15,torusRadius:15,torusTube:5,cylinderRadius:10,cylinderHeight:40,planeBend:2.3,planeTwist:-2.9,
    silhouetteFade:.83,cylinderFade:.08,ribbonFade:.31,flatShading:false,cameraLock:false,cameraX:0,cameraY:0,cameraZ:0,
    cameraRotationX:-.007,cameraRotationY:-.238,cameraRotationZ:0,cameraZoom:1
  };
  let gradient, paused=false, visible=true;
  try{
    gradient=new window.neat.NeatGradient({...config,ref,speed:reduce.matches?0:config.speed});
  }catch{control.hidden=true;ref.hidden=true;return}
  function sync(){
    gradient.speed=paused||!visible||reduce.matches||document.hidden||document.querySelector('dialog[open]')?0:config.speed;
    control.hidden=reduce.matches;
    control.textContent=paused?'Resume animation':'Pause animation';
  }
  control.onclick=()=>{paused=!paused;sync()};
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(ref);
  document.querySelectorAll('dialog').forEach(d=>new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  sync();
})();
