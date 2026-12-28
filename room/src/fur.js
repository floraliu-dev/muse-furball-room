// fur.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// Shell-fur material: 20 skinned shells sharing the doll skeleton.
export function installFur(ctx) {
ctx.furMaterial=function furMaterial(base,h,L){
  var m=base.clone();m.side=ctx.THREE.FrontSide;
  m.onBeforeCompile=function(s){
    s.uniforms.uH={value:h};s.uniforms.uL={value:L};
    s.vertexShader='attribute float _fur;varying float vF;varying vec3 vP;uniform float uH,uL;\n'
      +s.vertexShader.replace('#include <begin_vertex>',
        'vF=_fur;vP=position;vec3 transformed=position+(normal+vec3(0.,-.9*uH,0.))*uL*uH*_fur;');
    s.fragmentShader='varying float vF;varying vec3 vP;uniform float uH;\n'
      +'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'
      +s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'
+'vec3 g=vP*vec3(210.,120.,210.);vec3 c=floor(g);float r=h3(c);\n'
+'float d=length((fract(g)-.5)*vec3(1.,.6,1.));\n'
+'if(vF<.05||r*vF<uH*.95||d>.62*(1.-uH*.75))discard;\n'
+'diffuseColor.rgb*=mix(.93,1.1,uH);');
  };
  m.customProgramCacheKey=function(){return 'fur';};
  return m;
};
/* gait, reference-video style (true-3D Mao small quick steps, short
   legs mostly under the body, hips do not twist side to side, only a
   small weight shift): brisk toddle, legs swing from the hip only,
   near-linear stance so the planted foot does not slip. Ground speed
   is matched to stride (speed = stride / half cycle): no foot slip,
   no running, legs never stretch. the walk speed is 1.5x the earlier
   speed: same stride (0.44 rad swing), cycle 0.52s -> 0.347s, so
   cadence rises in step and feet still match the ground:
   0.99 -> 1.49 room units/s. Turn/speed smoothing below is scaled
   by the same 1.5 so her spatial turning behaviour is unchanged. */
}

