import{a as he}from"./paths.DZxmEn9v.js";import{p as pe,u as fe,t as we,b as ge,c as be,i as E,e as $,d as xe,s as ee}from"./template.DrsvjOOp.js";import{s as Me}from"./class.BAKWkNRk.js";import{b as Ae,W as ye,S as te,O as Pe,D as Se,a as ae,V as M,P as Te,M as Ie,T as Ce,L as oe,C as ie,N as Re,c as We,B as De,d as x,A as ke,e as Ee,f as Fe,g as ze}from"./three.module.DrlYochg.js";import"./attributes.DntkvJKn.js";var Be=xe('<div aria-hidden="true"></div>');function Xe(ne,se){pe(se,!0);const re=he("/images/campaign/hero-amira-prive-3d.webp");let A=ee(null),F=ee(!1);fe(()=>{const o=E(A);if(!o||typeof window>"u"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const m=o.closest(".cinema-scene--hero")??o;let r=o.clientWidth||window.innerWidth,l=o.clientHeight||window.innerHeight;const u=window.matchMedia("(max-width: 768px)").matches;let h=u?1:Math.min(window.devicePixelRatio||1,1.25),a;try{a=new ye({antialias:!1,alpha:!1,powerPreference:"high-performance"})}catch{return}a.setSize(r,l),a.setPixelRatio(h),a.setClearColor(262918,1),a.autoClear=!1,o.appendChild(a.domElement);const B=new te,le=new Pe(-1,1,1,-1,0,1),p=new Se(new Uint8Array([4,3,6,255]),1,1);p.needsUpdate=!0;const n={uImage:{value:p},uDepth:{value:p},uResolution:{value:new M(r,l)},uImageAspect:{value:16/9},uAlignX:{value:u?.54:.72},uPointer:{value:new M(0,0)},uTime:{value:0}},U=new ae({uniforms:n,depthTest:!1,depthWrite:!1,vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D uImage;
        uniform sampler2D uDepth;
        uniform vec2 uResolution;
        uniform float uImageAspect;
        uniform float uAlignX;
        uniform vec2 uPointer;
        uniform float uTime;
        varying vec2 vUv;

        vec2 coverUv(vec2 uv) {
          vec2 zoomed = (uv - 0.5) * 0.94 + 0.5;
          float viewAspect = uResolution.x / max(uResolution.y, 1.0);
          vec2 s = vec2(1.0);
          if (viewAspect > uImageAspect) s.y = uImageAspect / viewAspect;
          else s.x = viewAspect / uImageAspect;
          vec2 off = vec2((1.0 - s.x) * uAlignX, (1.0 - s.y) * 0.5);
          return zoomed * s + off;
        }

        void main() {
          vec2 baseUv = coverUv(vUv);
          vec2 breath = vec2(sin(uTime * 0.32) * 0.0022, cos(uTime * 0.24) * 0.0018);
          vec2 shift = uPointer * vec2(0.018, 0.012) + breath;

          vec2 uv = baseUv;
          for (int i = 0; i < 4; i++) {
            float d = texture2D(uDepth, clamp(uv, 0.002, 0.998)).r;
            uv = mix(uv, baseUv - shift * (d - 0.42), 0.55);
          }

          vec3 col = texture2D(uImage, clamp(uv, 0.002, 0.998)).rgb;
          float warmMask = clamp((col.r - col.b) * 1.4, 0.0, 1.0) * smoothstep(0.30, 0.85, col.r);
          col += vec3(1.0, 0.72, 0.24) * warmMask * (0.5 + 0.5 * sin(uTime * 1.5)) * 0.14;

          float leftGuard = smoothstep(0.56, 0.06, vUv.x);
          col *= (1.0 - leftGuard * 0.44);
          gl_FragColor = vec4(col, 1.0);
        }
      `}),L=new Te(2,2);B.add(new Ie(L,U));function ce(e){const t=document.createElement("canvas"),v=256,k=Math.max(1,Math.round(e.height/Math.max(1,e.width)*v));t.width=v,t.height=k;const g=t.getContext("2d");if(!g)return p;g.filter="blur(6px)",g.drawImage(e,0,0,v,k);const Q=g.getImageData(0,0,v,k),s=Q.data;for(let i=0;i<s.length;i+=4){const ue=s[i]*.38+s[i+1]*.38+s[i+2]*.24,ve=Math.min(255,Math.pow(ue/255,.68)*255);s[i]=s[i+1]=s[i+2]=ve,s[i+3]=255}g.putImageData(Q,0,0);const b=new ze(t);return b.minFilter=b.magFilter=oe,b.wrapS=b.wrapT=ie,b}const de=new Ce;let _=null,P=null;de.load(re,e=>{e.minFilter=e.magFilter=oe,e.wrapS=e.wrapT=ie,e.colorSpace=Re,_=e,n.uImage.value=e,e.image?.width&&e.image?.height&&(n.uImageAspect.value=e.image.width/e.image.height,P=ce(e.image),n.uDepth.value=P),$(F,!0)});const G=new te,f=new We(40,r/Math.max(1,l),.5,80);f.position.set(0,u?1.45:1.85,u?11.4:14.5),f.lookAt(0,-.7,0);const S=u?1200:2800,H=u?12:24,w=S+H,c=new Float32Array(w*3),T=new Float32Array(w),I=new Float32Array(w),C=new Float32Array(w),R=new Float32Array(w),X=6;for(let e=0;e<S;e++){const t=e%X,v=(t/(X-1)-.5)*9;c[e*3+0]=(Math.random()-.5)*28,c[e*3+1]=-1.35+(Math.random()-.5)*.25,c[e*3+2]=v+(Math.random()-.5)*1.4,T[e]=Math.random(),I[e]=t===2||t===4||Math.random()>.65?1:0,C[e]=6+Math.pow(Math.random(),2)*14,R[e]=0}for(let e=0;e<H;e++){const t=S+e;c[t*3+0]=(Math.random()-.5)*24,c[t*3+1]=-2.2+Math.random()*4.2,c[t*3+2]=(Math.random()-.5)*10,T[t]=Math.random(),I[t]=Math.random()>.45?1:0,C[t]=36+Math.random()*48,R[t]=1}const d=new De;d.setAttribute("position",new x(c,3)),d.setAttribute("aSeed",new x(T,1)),d.setAttribute("aRibbon",new x(I,1)),d.setAttribute("aSize",new x(C,1)),d.setAttribute("aIsBokeh",new x(R,1));const W={uTime:{value:0},uPixelRatio:{value:h}},O=new ae({uniforms:W,transparent:!0,depthWrite:!1,blending:ke,vertexShader:`
        uniform float uTime;
        uniform float uPixelRatio;
        attribute float aSeed;
        attribute float aRibbon;
        attribute float aSize;
        attribute float aIsBokeh;
        varying float vWarmth;
        varying float vAlpha;
        varying float vIsBokeh;

        void main() {
          vec3 pos = position;
          if (aIsBokeh < 0.5) {
            pos.x = mod(pos.x + 14.0 + uTime * (0.28 + aSeed * 0.14), 28.0) - 14.0;
            float yWave = sin(pos.x * 0.34 - uTime * 0.52 + pos.z * 0.45) * 0.95
                        + cos(pos.z * 0.62 - uTime * 0.4) * 0.52;
            pos.y += yWave;
            float crest = smoothstep(-0.5, 1.35, yWave);
            vWarmth = clamp(aRibbon * 0.75 + crest * 0.3, 0.0, 1.0);
            float edgeFade = smoothstep(-14.0, -9.0, pos.x) * smoothstep(14.0, 9.5, pos.x);
            vAlpha = (0.34 + crest * 0.62) * edgeFade;
          } else {
            pos.y += sin(uTime * 0.35 + aSeed * 20.0) * 0.4;
            vWarmth = aRibbon;
            vAlpha = 0.24 + 0.14 * sin(uTime * 0.85 + aSeed * 30.0);
          }

          vec4 mvPosition = viewMatrix * modelMatrix * vec4(pos, 1.0);
          float viewDepth = max(-mvPosition.z, 1.0);
          vIsBokeh = aIsBokeh;
          gl_PointSize = (aSize * uPixelRatio) * (10.5 / viewDepth);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,fragmentShader:`
        varying float vWarmth;
        varying float vAlpha;
        varying float vIsBokeh;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;

          vec3 champagne = vec3(0.96, 0.87, 0.66);
          vec3 liquidGold = vec3(0.98, 0.74, 0.26);
          vec3 saffron = vec3(0.96, 0.45, 0.14);
          vec3 col = mix(champagne, mix(liquidGold, saffron, vWarmth), 0.65);

          float shape = vIsBokeh > 0.5
            ? smoothstep(1.0, 0.25, d) * 0.38
            : exp(-d * d * 7.5);
          float alpha = shape * vAlpha * 0.85;
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `});G.add(new Ee(d,O));const D=new M,j=new M,q=e=>{const t=m.getBoundingClientRect();D.set((e.clientX-t.left)/Math.max(1,t.width)*2-1,-((e.clientY-t.top)/Math.max(1,t.height))*2+1)},N=()=>D.set(0,0);m.addEventListener("pointermove",q,{passive:!0}),m.addEventListener("pointerleave",N,{passive:!0});let V=!0;const Y=new IntersectionObserver(e=>{V=e[0]?.isIntersecting??!0},{threshold:.02});Y.observe(m);const Z=()=>{r=o.clientWidth||window.innerWidth,l=o.clientHeight||window.innerHeight;const e=window.innerWidth<=768;h=e?1:Math.min(window.devicePixelRatio||1,1.25),f.aspect=r/Math.max(1,l),f.updateProjectionMatrix(),a.setPixelRatio(h),a.setSize(r,l),n.uResolution.value.set(r,l),n.uAlignX.value=e?.54:.72,W.uPixelRatio.value=h};window.addEventListener("resize",Z,{passive:!0});let J=0;const me=new Fe,K=()=>{if(J=requestAnimationFrame(K),!V||document.hidden||window.scrollY>window.innerHeight*.92)return;const e=me.getElapsedTime();j.lerp(D,.07),n.uPointer.value.copy(j),n.uTime.value=e,W.uTime.value=e,a.clear(),a.render(B,le),a.render(G,f)};return K(),()=>{cancelAnimationFrame(J),Y.disconnect(),m.removeEventListener("pointermove",q),m.removeEventListener("pointerleave",N),window.removeEventListener("resize",Z),L.dispose(),U.dispose(),d.dispose(),O.dispose(),_?.dispose(),P?.dispose(),p.dispose(),a.dispose(),a.domElement.parentNode===o&&o.removeChild(a.domElement)}});var y=Be();let z;Ae(y,o=>$(A,o),()=>E(A)),we(()=>z=Me(y,1,"hero-webgl-stage",null,z,{"is-ready":E(F)})),ge(ne,y),be()}export{Xe as default};
