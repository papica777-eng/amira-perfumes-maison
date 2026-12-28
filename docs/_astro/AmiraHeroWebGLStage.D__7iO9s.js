import{a as Ve}from"./paths.BwAFUeOY.js";import{p as Qe,u as Oe,t as Ge,b as Ne,c as je,i as Y,e as Te,d as Ke,s as Ce}from"./template.ceki5H9c.js";import{s as Xe}from"./class.auc3Uiho.js";import{M as Ae,O as Be,B as Re,F as Se,S as C,U as Z,V as f,W as A,H as B,N as qe,T as Ye,C as V,a as b,A as De,b as Ze,c as Je,d as $e,e as _e,L as W,D as et,P as tt,f as st,g as ye,h as it,i as at,j as k,k as rt,l as ot,m as lt,R as nt,n as ut}from"./three.module.D1O4G_OI.js";import"./attributes.DntkvJKn.js";const H={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class I{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const ht=new Be(-1,1,1,-1,0,1);class ct extends Re{constructor(){super(),this.setAttribute("position",new Se([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Se([0,2,0,0,2,0],2))}}const ft=new ct;class Ue{constructor(e){this._mesh=new Ae(ft,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,ht)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class ze extends I{constructor(e,s="tDiffuse"){super(),this.textureID=s,this.uniforms=null,this.material=null,e instanceof C?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Z.clone(e.uniforms),this.material=new C({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Ue(this.material)}render(e,s,r){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=r.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(s),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Pe extends I{constructor(e,s){super(),this.scene=e,this.camera=s,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,s,r){const o=e.getContext(),t=e.state;t.buffers.color.setMask(!1),t.buffers.depth.setMask(!1),t.buffers.color.setLocked(!0),t.buffers.depth.setLocked(!0);let a,l;this.inverse?(a=0,l=1):(a=1,l=0),t.buffers.stencil.setTest(!0),t.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),t.buffers.stencil.setFunc(o.ALWAYS,a,4294967295),t.buffers.stencil.setClear(l),t.buffers.stencil.setLocked(!0),e.setRenderTarget(r),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(s),this.clear&&e.clear(),e.render(this.scene,this.camera),t.buffers.color.setLocked(!1),t.buffers.depth.setLocked(!1),t.buffers.color.setMask(!0),t.buffers.depth.setMask(!0),t.buffers.stencil.setLocked(!1),t.buffers.stencil.setFunc(o.EQUAL,1,4294967295),t.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),t.buffers.stencil.setLocked(!0)}}class mt extends I{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class dt{constructor(e,s){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),s===void 0){const r=e.getSize(new f);this._width=r.width,this._height=r.height,s=new A(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:B}),s.texture.name="EffectComposer.rt1"}else this._width=s.width,this._height=s.height;this.renderTarget1=s,this.renderTarget2=s.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ze(H),this.copyPass.material.blending=qe,this.timer=new Ye}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,s){this.passes.splice(s,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const s=this.passes.indexOf(e);s!==-1&&this.passes.splice(s,1)}isLastEnabledPass(e){for(let s=e+1;s<this.passes.length;s++)if(this.passes[s].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const s=this.renderer.getRenderTarget();let r=!1;for(let o=0,t=this.passes.length;o<t;o++){const a=this.passes[o];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,r),a.needsSwap){if(r){const l=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(l.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(l.EQUAL,1,4294967295)}this.swapBuffers()}Pe!==void 0&&(a instanceof Pe?r=!0:a instanceof mt&&(r=!1))}}this.renderer.setRenderTarget(s)}reset(e){if(e===void 0){const s=this.renderer.getSize(new f);this._pixelRatio=this.renderer.getPixelRatio(),this._width=s.width,this._height=s.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,s){this._width=e,this._height=s;const r=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(r,o),this.renderTarget2.setSize(r,o);for(let t=0;t<this.passes.length;t++)this.passes[t].setSize(r,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class vt extends I{constructor(e,s,r=null,o=null,t=null){super(),this.scene=e,this.camera=s,this.overrideMaterial=r,this.clearColor=o,this.clearAlpha=t,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new V}render(e,s,r){const o=e.autoClear;e.autoClear=!1;let t,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(t=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:r),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(t),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=o}}const pt={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new V(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class R extends I{constructor(e,s=1,r,o){super(),this.strength=s,this.radius=r,this.threshold=o,this.resolution=e!==void 0?new f(e.x,e.y):new f(256,256),this.clearColor=new V(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let t=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new A(t,a,{type:B,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const p=new A(t,a,{type:B,depthBuffer:!1});p.texture.name="UnrealBloomPass.h"+u,p.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(p);const d=new A(t,a,{type:B,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+u,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),t=Math.round(t/2),a=Math.round(a/2)}const l=pt;this.highPassUniforms=Z.clone(l.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new C({uniforms:this.highPassUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader}),this.separableBlurMaterials=[];const n=[6,10,14,18,22];t=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(n[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new f(1/t,1/a),t=Math.round(t/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=s,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new b(1,1,1),new b(1,1,1),new b(1,1,1),new b(1,1,1),new b(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Z.clone(H.uniforms),this.blendMaterial=new C({uniforms:this.copyUniforms,vertexShader:H.vertexShader,fragmentShader:H.fragmentShader,premultipliedAlpha:!0,blending:De,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new V,this._oldClearAlpha=1,this._basic=new Ze,this._fsQuad=new Ue(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,s){let r=Math.round(e/2),o=Math.round(s/2);this.renderTargetBright.setSize(r,o);for(let t=0;t<this.nMips;t++)this.renderTargetsHorizontal[t].setSize(r,o),this.renderTargetsVertical[t].setSize(r,o),this.separableBlurMaterials[t].uniforms.invSize.value=new f(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2)}render(e,s,r,o,t){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),t&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let l=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=l.texture,this.separableBlurMaterials[n].uniforms.direction.value=R.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[n]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=R.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[n]),e.clear(),this._fsQuad.render(e),l=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,t&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(r),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){const s=[],r=e/3;for(let a=0;a<e;a++)s.push(.39894*Math.exp(-.5*a*a/(r*r))/r);const o=[],t=[];for(let a=1;a<e;a+=2){const l=s[a],n=a+1<e?s[a+1]:0,c=l+n;o.push((a*l+(a+1)*n)/c),t.push(c)}return new C({defines:{KERNEL_PAIRS:o.length},uniforms:{colorTexture:{value:null},invSize:{value:new f(.5,.5)},direction:{value:new f(.5,.5)},centerWeight:{value:s[0]},gaussianOffsets:{value:o},gaussianWeights:{value:t}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new C({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}R.BlurDirectionX=new f(1,0);R.BlurDirectionY=new f(0,1);var gt=Ke('<div aria-hidden="true"></div>');function Ct(g,e){Qe(e,!0);const s=Ve("/images/campaign/hero-amira-prive-3d.webp");let r=Ce(null),o=Ce(!1);Oe(()=>{const l=Y(r);if(!l||typeof window>"u"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const n=l.closest(".cinema-scene--hero")??l;let c=l.clientWidth||window.innerWidth,u=l.clientHeight||window.innerHeight;const p=window.matchMedia("(max-width: 768px)").matches;let d=p?1:Math.min(window.devicePixelRatio||1,2),m;try{m=new $e({antialias:!1,powerPreference:"high-performance"})}catch{return}m.setSize(c,u),m.setPixelRatio(d),m.setClearColor(262918,1),m.autoClear=!1,l.appendChild(m.domElement);const J=new _e,Fe=new Be(-1,1,1,-1,0,1),L=new A(Math.max(1,Math.floor(c*d)),Math.max(1,Math.floor(u*d)),{minFilter:W,magFilter:W,type:B}),D=new et(new Uint8Array([4,3,6,255]),1,1);D.needsUpdate=!0;const w={uImage:{value:D},uDepth:{value:D},uResolution:{value:new f(c,u)},uImageAspect:{value:16/9},uAlignX:{value:p?.54:.72},uPointer:{value:new f(0,0)},uTime:{value:0},uParallaxStrength:{value:new f(.022,.014)}},$=new C({uniforms:w,depthTest:!1,depthWrite:!1,vertexShader:`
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
        uniform vec2 uParallaxStrength;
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
          vec2 breath = vec2(sin(uTime * 0.32) * 0.0026, cos(uTime * 0.24) * 0.002);
          vec2 shift = uPointer * uParallaxStrength + breath;

          vec2 uv = baseUv;
          for (int i = 0; i < 6; i++) {
            float d = texture2D(uDepth, clamp(uv, 0.002, 0.998)).r;
            vec2 target = baseUv - shift * (d - 0.42);
            uv = mix(uv, target, 0.55);
          }

          vec2 finalUv = clamp(uv, 0.002, 0.998);
          vec3 col = texture2D(uImage, finalUv).rgb;

          // Subtle liquid-gold & saffron core shimmer
          float warmMask = clamp((col.r - col.b) * 1.45, 0.0, 1.0) * smoothstep(0.30, 0.85, col.r);
          float pulse = 0.5 + 0.5 * sin(uTime * 1.55);
          col += vec3(1.0, 0.72, 0.24) * warmMask * pulse * 0.14;

          // Optical left editorial contrast guard
          float leftGuard = smoothstep(0.56, 0.06, vUv.x);
          col *= (1.0 - leftGuard * 0.44);

          gl_FragColor = vec4(col, 1.0);
        }
      `}),ee=new tt(2,2);J.add(new Ae(ee,$));function Ee(i){const h=document.createElement("canvas"),v=512,M=Math.max(1,Math.round(i.height/Math.max(1,i.width)*v));h.width=v,h.height=M;const F=h.getContext("2d");if(!F)return D;F.filter="blur(9px)",F.drawImage(i,0,0,v,M);const Me=F.getImageData(0,0,v,M),T=Me.data;for(let x=0;x<T.length;x+=4){const We=T[x]*.38+T[x+1]*.38+T[x+2]*.24,He=Math.min(255,Math.pow(We/255,.68)*255);T[x]=T[x+1]=T[x+2]=He,T[x+3]=255}F.putImageData(Me,0,0);const E=new lt(h);return E.minFilter=E.magFilter=W,E.wrapS=E.wrapT=ye,E}const ke=new st;let te=null,Q=null;ke.load(s,i=>{i.minFilter=i.magFilter=W,i.wrapS=i.wrapT=ye,i.colorSpace=it,te=i,w.uImage.value=i,i.image?.width&&i.image?.height&&(w.uImageAspect.value=i.image.width/i.image.height,Q=Ee(i.image),w.uDepth.value=Q),Te(o,!0)});const se=new _e,S=new at(40,c/Math.max(1,u),.5,90);S.position.set(0,p?1.45:1.85,p?11.4:14.5),S.lookAt(0,-.7,0);const O=p?11e3:22e3,ie=p?60:120,U=O+ie,_=new Float32Array(U*3),G=new Float32Array(U),N=new Float32Array(U),j=new Float32Array(U),K=new Float32Array(U),ae=7;for(let i=0;i<O;i++){const h=i%ae,v=(h/(ae-1)-.5)*9.5,M=(Math.random()+Math.random()+Math.random()-1.5)*.95;_[i*3+0]=(Math.random()-.5)*30,_[i*3+1]=-1.35+(Math.random()-.5)*.22,_[i*3+2]=v+M,G[i]=Math.random(),N[i]=h===2||h===4||Math.random()>.68?1:0,j[i]=6.5+Math.pow(Math.random(),2.2)*18,K[i]=0}for(let i=0;i<ie;i++){const h=O+i,v=Math.random()>.45;_[h*3+0]=(Math.random()-.5)*26,_[h*3+1]=-2.4+Math.random()*4.4,_[h*3+2]=v?5.5+Math.random()*5.2:-6.5-Math.random()*6,G[h]=Math.random(),N[h]=Math.random()>.44?1:0,j[h]=v?70+Math.random()*110:50+Math.random()*80,K[h]=1}const y=new Re;y.setAttribute("position",new k(_,3)),y.setAttribute("aSeed",new k(G,1)),y.setAttribute("aRibbon",new k(N,1)),y.setAttribute("aSize",new k(j,1)),y.setAttribute("aIsBokeh",new k(K,1));const P={uTime:{value:0},uMouse:{value:new b(999,0,999)},uMouseActive:{value:0},uFocusDepth:{value:14.2},uPixelRatio:{value:d}},re=new C({uniforms:P,transparent:!0,depthWrite:!1,blending:De,vertexShader:`
        uniform float uTime;
        uniform vec3 uMouse;
        uniform float uMouseActive;
        uniform float uFocusDepth;
        uniform float uPixelRatio;

        attribute float aSeed;
        attribute float aRibbon;
        attribute float aSize;
        attribute float aIsBokeh;

        varying float vWarmth;
        varying float vCoc;
        varying float vAlpha;
        varying float vIsBokeh;

        float silkWave(vec3 p, float t) {
          float w1 = sin(p.x * 0.34 - t * 0.52 + sin(p.z * 0.45 + t * 0.24) * 1.4) * 1.05;
          float w2 = cos(p.z * 0.62 + p.x * 0.22 - t * 0.40) * 0.68;
          float w3 = sin(p.x * 0.78 - p.z * 0.52 + t * 0.72) * 0.28;
          return w1 + w2 + w3;
        }

        void main() {
          vec3 pos = position;

          if (aIsBokeh < 0.5) {
            pos.x = mod(pos.x + 15.0 + uTime * (0.26 + aSeed * 0.14), 30.0) - 15.0;
            float yWave = silkWave(pos, uTime);
            pos.y += yWave;
            pos.z += cos(pos.x * 0.3 + uTime * 0.38) * 0.35;

            float dist = length(pos.xz - uMouse.xz);
            float cursorLift = exp(-dist * dist * 0.12) * uMouseActive;
            pos.y += cursorLift * 0.95;

            float crest = smoothstep(-0.6, 1.45, yWave);
            vWarmth = clamp(aRibbon * 0.76 + crest * 0.34 + cursorLift * 0.45, 0.0, 1.0);
            float edgeFade = smoothstep(-15.0, -9.5, pos.x) * smoothstep(15.0, 10.5, pos.x);
            vAlpha = (0.30 + crest * 0.68) * edgeFade;
          } else {
            pos.y += sin(uTime * 0.35 + aSeed * 20.0) * 0.45;
            pos.x += cos(uTime * 0.24 + aSeed * 15.0) * 0.55;
            vWarmth = aRibbon;
            vAlpha = 0.20 + 0.16 * sin(uTime * 0.85 + aSeed * 30.0);
          }

          vec4 mvPosition = viewMatrix * modelMatrix * vec4(pos, 1.0);
          float viewDepth = max(-mvPosition.z, 1.0);

          float coc = clamp(abs(viewDepth - uFocusDepth) / 7.5, 0.0, 1.0);
          vCoc = aIsBokeh > 0.5 ? max(coc, 0.85) : coc;
          vIsBokeh = aIsBokeh;

          float sizeBoost = aIsBokeh > 0.5 ? 1.0 : (1.0 + coc * 2.1);
          gl_PointSize = (aSize * sizeBoost * uPixelRatio) * (11.0 / viewDepth);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,fragmentShader:`
        varying float vWarmth;
        varying float vCoc;
        varying float vAlpha;
        varying float vIsBokeh;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;

          // Haute-Parfumerie Palette: Smoked Amethyst -> Champagne Gold -> Molten Saffron
          vec3 smokedBronze  = vec3(0.54, 0.36, 0.14);
          vec3 champagneSilk = vec3(0.96, 0.87, 0.66);
          vec3 moltenSaffron = vec3(0.95, 0.42, 0.12);
          vec3 liquidGold    = vec3(0.98, 0.76, 0.28);

          vec3 coolCol = mix(smokedBronze, champagneSilk, smoothstep(0.0, 0.55, vWarmth));
          vec3 warmCol = mix(moltenSaffron, liquidGold, smoothstep(0.55, 1.0, vWarmth));
          vec3 baseCol = mix(coolCol, warmCol, smoothstep(0.38, 0.72, vWarmth));

          float shape;
          if (vIsBokeh > 0.5) {
            float disc = smoothstep(1.0, 0.84, d);
            float rim = smoothstep(0.52, 0.88, d) * 0.26;
            shape = disc * (0.32 + rim);
          } else {
            float pinpoint = exp(-d * d * mix(20.0, 4.2, vCoc));
            float softBokeh = smoothstep(1.0, 0.76, d) * 0.34 * vCoc;
            shape = mix(pinpoint, pinpoint * 0.35 + softBokeh, vCoc);
            baseCol += vec3(1.0, 0.96, 0.86) * pinpoint * (1.0 - vCoc) * 0.42;
          }

          float energyScale = vIsBokeh > 0.5 ? 0.48 : mix(0.95, 0.34, vCoc);
          float alpha = shape * vAlpha * energyScale;
          if (alpha < 0.004) discard;

          gl_FragColor = vec4(baseCol * alpha, alpha);
        }
      `});se.add(new rt(y,re));const oe=new A(Math.max(1,Math.floor(c*d)),Math.max(1,Math.floor(u*d)),{type:B}),z=new dt(m,oe);z.addPass(new vt(se,S));const le=new R(new f(c,u),.82,.52,.3);z.addPass(le);const ne=new ze({uniforms:{tDiffuse:{value:null},uBgTexture:{value:L.texture},uTime:{value:0}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform sampler2D uBgTexture;
        uniform float uTime;
        varying vec2 vUv;

        vec3 aces(vec3 x) {
          return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
        }

        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        void main() {
          vec3 bg = texture2D(uBgTexture, vUv).rgb;
          vec3 fx = pow(aces(texture2D(tDiffuse, vUv).rgb * 1.06), vec3(1.0 / 2.2));
          fx *= smoothstep(0.94, 0.42, vUv.y);
          vec3 col = 1.0 - (1.0 - bg) * (1.0 - fx * 0.82);
          float grain = (hash12(gl_FragCoord.xy + fract(uTime * 19.1) * 100.0) - 0.5) * 0.018;
          gl_FragColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
        }
      `});z.addPass(ne);const ue=new nt,he=new f,X=new f,ce=new f,fe=new b(999,-1.35,999),Ie=new ut(new b(0,1,0),1.35),me=new b;let q=0;const de=i=>{const h=n.getBoundingClientRect(),v=(i.clientX-h.left)/Math.max(1,h.width)*2-1,M=-((i.clientY-h.top)/Math.max(1,h.height))*2+1;X.set(v,M),he.set(v,M),ue.setFromCamera(he,S),ue.ray.intersectPlane(Ie,me)&&(fe.copy(me),q=1)},ve=()=>{X.set(0,0),q=0};n.addEventListener("pointermove",de,{passive:!0}),n.addEventListener("pointerleave",ve,{passive:!0});let pe=!0;const ge=new IntersectionObserver(i=>{pe=i[0]?.isIntersecting??!0},{threshold:.02});ge.observe(n);const xe=()=>{c=l.clientWidth||window.innerWidth,u=l.clientHeight||window.innerHeight;const i=window.innerWidth<=768;d=i?1:Math.min(window.devicePixelRatio||1,2),S.aspect=c/Math.max(1,u),S.position.z=i?11.4:14.5,S.updateProjectionMatrix(),m.setPixelRatio(d),m.setSize(c,u),L.setSize(Math.max(1,Math.floor(c*d)),Math.max(1,Math.floor(u*d))),z.setSize(c,u),le.resolution.set(c,u),w.uResolution.value.set(c,u),w.uAlignX.value=i?.54:.72,P.uPixelRatio.value=d};window.addEventListener("resize",xe,{passive:!0});let be=0;const Le=new ot,we=()=>{if(be=requestAnimationFrame(we),!pe)return;const i=Le.getElapsedTime();ce.lerp(X,.06),w.uPointer.value.copy(ce),w.uTime.value=i,P.uTime.value=i,P.uMouse.value.lerp(fe,.08),P.uMouseActive.value+=(q-P.uMouseActive.value)*.08,ne.uniforms.uTime.value=i,m.setRenderTarget(L),m.clear(),m.render(J,Fe),m.setRenderTarget(null),z.render()};return we(),()=>{cancelAnimationFrame(be),ge.disconnect(),n.removeEventListener("pointermove",de),n.removeEventListener("pointerleave",ve),window.removeEventListener("resize",xe),ee.dispose(),$.dispose(),y.dispose(),re.dispose(),L.dispose(),oe.dispose(),te?.dispose(),Q?.dispose(),D.dispose(),m.dispose(),m.domElement.parentNode===l&&l.removeChild(m.domElement)}});var t=gt();let a;Je(t,l=>Te(r,l),()=>Y(r)),Ge(()=>a=Xe(t,1,"hero-webgl-stage",null,a,{"is-ready":Y(o)})),Ne(g,t),je()}export{Ct as default};
