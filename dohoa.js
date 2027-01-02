// Hình ảnh giống thật. Nạp sau map.js, trước world.js vì world.js tạo vật liệu ngay lúc nạp.
// Mỗi khung hình: ảnh soi gương (chỉ khi đường ướt) -> cảnh chính kèm độ sâu -> bóng kẽ và tia nắng ở nửa cỡ -> ghép lại
// -> nhòe chuyển động, màu phim -> màn hình. Bảng số, bản đồ là HTML nên luôn nét.
// Thử trong bảng điều khiển của trình duyệt: DH.on.ao = 0 (tắt một hiệu ứng), DH.fake = { wet: 1, pud: 0.44 } (ép đường ướt).
const DH = (() => {
  const touch = matchMedia('(pointer:coarse)').matches;
  // road, soft, leaf, wall, river chỉ có tác dụng lúc nạp trang; các mục còn lại đổi được lúc đang chạy
  const on = {
    road: 1, // mặt đường có nhiễu, gồ ghề, độ nhám, ổ gà, ướt khô
    refl: 1, // vũng nước và đường ướt soi gương
    sky: 1, // bầu trời hắt lên vỏ xe, mặt đường, mặt nước
    ao: 1, // bóng kẽ dưới mái hiên, gầm xe
    vol: 1, // nắng xuyên qua không khí
    soft: 1, // bóng càng xa vật cản càng nhòe
    leaf: 0, // lá cho nắng xuyên qua
    wall: 0, // tường, mặt tiền nổi gờ
    river: 0, // sóng nước
    spray: 0, // nước văng theo bánh xe
    blur: 0, // nhòe chuyển động
    grade: 1, // màu phim
  };
  if (touch) for (const k in on) on[k] = 0; // điện thoại, máy tính bảng giữ hình như cũ
  // Mở trang với ?tat=refl,ao ở cuối địa chỉ thì tắt các hiệu ứng đó, để so trên máy không mở bảng điều khiển
  for (const k of (new URLSearchParams(location.search).get('tat') || '').split(',')) if (k in on) on[k] = 0;
  // Mức tỉ mỉ. Đã đo ở cỡ hình 2304x1440, đường ướt: giảm một số ở đây chỉ đỡ 1 đến 3% thời gian vẽ. Máy chậm thì tắt hẳn mới đáng kể:
  // refl đỡ khoảng 16%, ao và vol (phải tắt cả hai) đỡ khoảng 12%
  const FINE = {
    mirror: 0.5, // cỡ ảnh soi gương so với màn hình
    far: 260, // ảnh soi gương thấy xa mấy mét
    tiny: 0.02, // vật nhỏ hơn mức này (bán kính chia khoảng cách) thì không soi
    ao: 9, // số mẫu dò bóng kẽ
    ray: 14, // số bước dò tia nắng
    soft: 16, // số mẫu làm mềm bóng
  };
  const v2 = new THREE.Vector2(),
    m4 = () => new THREE.Matrix4(),
    modv = (v, m) => ((v % m) + m) % m;

  // Trong shader, chỗ đọc ảnh nằm trong nhánh 'if' luôn ghi rõ mức thu nhỏ (Lod). Để máy tự chọn mức thì trình biên dịch phải
  // chạy cả hai nhánh, riêng bóng mềm đã chậm thêm một phần ba.
  // smoothstep(a, b, x) phải có a < b: viết ngược thì chuẩn GLSL không bảo đảm kết quả, mỗi card có thể ra một kiểu.
  // ---------- Số dùng chung cho mọi shader ----------
  const U = {
    uWet: { value: 0 }, // mặt đường ướt 0..1
    uPud: { value: 0 }, // mực nước đọng 0..1, chỗ nào trũng hơn mức này thì thành vũng
    uRain: { value: 0 },
    uNight: { value: 0 },
    uDeep: { value: 300 }, // chiều sâu hộp bóng, mét
    uPl: { value: new THREE.Vector4(0, 1, 0, 0) }, // mặt phẳng đường dưới xe, theo mắt nhìn
    uT: { value: 0 },
    uRefl: { value: null },
    uReflM: { value: m4() }, // vị trí theo mắt nhìn -> chỗ trên ảnh soi gương
    uReflOn: { value: 0 },
    uHat: { value: null }, // đá dăm, mảng 2 m: xy pháp tuyến, z độ cao, w độ nhám
    uMid: { value: null }, // gồ ghề vừa, mảng 8 m
    uLo: { value: null }, // mảng 64 m: x chỗ trũng, y z w các đốm đậm nhạt
  };

  // ---------- 1. Nhiễu tự sinh, lặp liền mép ----------
  function fbm(n, cells, seed, oct) {
    const r = rng(seed),
      o = new Float32Array(n * n);
    let a = 1;
    for (let k = 0; k < oct; k++) {
      const c = cells << k,
        g = Float32Array.from({ length: c * c }, () => r());
      for (let y = 0; y < n; y++) {
        const v = (y / n) * c,
          j = Math.floor(v),
          f = v - j,
          fy = f * f * (3 - 2 * f),
          j1 = (j + 1) % c;
        for (let x = 0; x < n; x++) {
          const u = (x / n) * c,
            i = Math.floor(u),
            e = u - i,
            fx = e * e * (3 - 2 * e),
            i1 = (i + 1) % c,
            p = g[j * c + i] + (g[j * c + i1] - g[j * c + i]) * fx,
            q = g[j1 * c + i] + (g[j1 * c + i1] - g[j1 * c + i]) * fx;
          o[y * n + x] += (p + (q - p) * fy) * a;
        }
      }
      a *= 0.5;
    }
    let lo = Infinity,
      hi = -Infinity;
    for (const v of o) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    return o.map(v => (v - lo) / (hi - lo));
  }
  // Đá dăm: mỗi viên một ô lệch ngẫu nhiên, viên cao viên thấp, giữa các viên là khe
  function stones(n, c, seed) {
    const r = rng(seed),
      P = Float32Array.from({ length: c * c * 3 }, () => r()),
      o = new Float32Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x / n) * c,
          v = (y / n) * c,
          i = Math.floor(u),
          j = Math.floor(v);
        let b = 9,
          b2 = 9,
          h = 0;
        for (let a = -1; a < 2; a++)
          for (let e = -1; e < 2; e++) {
            const k = (((j + e + c) % c) * c + ((i + a + c) % c)) * 3,
              dx = i + a + P[k] - u,
              dy = j + e + P[k + 1] - v,
              d = dx * dx + dy * dy;
            if (d < b) {
              b2 = b;
              b = d;
              h = P[k + 2];
            } else if (d < b2) b2 = d;
          }
        o[y * n + x] = Math.min(1, (Math.sqrt(b2) - Math.sqrt(b)) * 2.2) * (0.55 + 0.45 * h);
      }
    return o;
  }
  function tex(n, f) {
    const d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) f(x, y).forEach((v, k) => (d[(y * n + x) * 4 + k] = clamp(Math.round(v * 255), 0, 255)));
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }
  const N = 512;
  let LO = null;
  // Độ trũng ở một tọa độ thế giới, cùng cách tính với 'low' trong shader (trừ phần mép đường), để biết bánh xe có cán vũng không
  const near = (x, z) => LO[Math.floor(modv(z, 1) * N) * N + Math.floor(modv(x, 1) * N)],
    lowAt = (x, z) => near(x / 64, z / 64) * 0.62 + near(x / 16 + 0.2, z / 16 + 0.2) * 0.38;
  function noises() {
    const at = (H, x, y) => H[((y + N) % N) * N + ((x + N) % N)],
      // xy: pháp tuyến, z: độ cao, w: một lớp nhiễu khác
      relief = (H, W, k) =>
        tex(N, (x, y) => {
          const gx = (at(H, x - 1, y) - at(H, x + 1, y)) * k,
            gy = (at(H, x, y - 1) - at(H, x, y + 1)) * k,
            l = Math.hypot(gx, gy, 1);
          return [(gx / l) * 0.5 + 0.5, (gy / l) * 0.5 + 0.5, at(H, x, y), W[y * N + x]];
        }),
      A = stones(N, 110, 3),
      B = fbm(N, 24, 7, 4),
      C = fbm(N, 9, 51, 7),
      D = fbm(N, 60, 57, 3),
      L = [fbm(N, 7, 11, 5), fbm(N, 5, 23, 6), fbm(N, 22, 31, 4), fbm(N, 64, 41, 3)];
    U.uHat.value = relief(
      A.map((v, i) => v * 0.75 + B[i] * 0.25),
      B,
      2.2,
    );
    U.uMid.value = relief(
      C.map((v, i) => v * 0.7 + D[i] * 0.3),
      D,
      5,
    );
    U.uLo.value = tex(N, (x, y) => L.map(q => q[y * N + x]));
    LO = L[0];
  }

  // ---------- 2, 3. Mặt đường: nhiễu, gồ ghề, độ nhám, ổ gà, ướt, vũng nước ----------
  // edge: mép đường trũng hơn giữa; hole: ngưỡng ổ gà, càng lớn càng nhiều; rough: độ sâu của đá dăm; grain: độ loang lổ; pud: dễ đọng nước
  const ROAD = {
    road: { edge: 1 },
    narrow: { edge: 1, hole: 0.13 },
    single: { edge: 1, hole: 0.15 },
    lane: { edge: 1, hole: 0.12 },
    asp: { hole: 0.15 },
    con: { rough: 0.35, hole: 0.1 },
    pave: { rough: 0.25, grain: 0.5, pud: 0.75 },
    hoa: { rough: 0.2, grain: 0.4, pud: 0.75 },
    dirt: { pud: 1.05 },
  };
  function road(m, kind) {
    if (!on.road) return m;
    const o = ROAD[kind],
      s = new THREE.MeshStandardMaterial({ map: m.map, vertexColors: m.vertexColors, side: m.side, roughness: 1, metalness: 0 });
    s.onBeforeCompile = q => {
      // Khác nhau bằng tham số chứ không bằng #define: mọi loại đường dùng chung một chương trình, khỏi khựng lúc gặp loại mới giữa đường
      Object.assign(q.uniforms, U, {
        uKind: { value: new THREE.Vector4(o.grain ?? 1, o.rough ?? 0.55, o.pud ?? 1, o.hole ?? 0) },
        uEdge: { value: o.edge ?? 0 },
      });
      // vNP: tọa độ thế giới rút gọn theo bội số 64 m, nhờ vậy số không quá lớn mà nhiễu vẫn liền giữa các mảnh
      q.vertexShader = ('varying vec3 vNP,vUpV;\n' + q.vertexShader).replace(
        '#include <worldpos_vertex>',
        `{ mat4 mm=modelMatrix;
        #ifdef USE_INSTANCING
          mm=modelMatrix*instanceMatrix;
        #endif
        vec3 wq=mat3(mm)*transformed;
        vNP=vec3(mod(modelMatrix[3].x,64.)+wq.x,(mm*vec4(transformed,1.)).y,mod(modelMatrix[3].z,64.)+wq.z);
        vUpV=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; }
        #include <worldpos_vertex>`,
      );
      q.fragmentShader = (
        `varying vec3 vNP,vUpV;
        uniform float uWet,uPud,uRain,uT,uReflOn,uNight,uEdge;uniform vec4 uPl,uKind;uniform sampler2D uRefl,uHat,uLo,uMid;uniform mat4 uReflM;
        float gDamp,gPud;vec3 gN;
        // vòng sóng của giọt mưa rơi xuống vũng
        vec2 ring(vec2 p,float t){vec2 c=floor(p),f=fract(p)-.5;float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5),h2=fract(h*91.7);
          vec2 d=f-(vec2(h,h2)-.5)*.5;float a=fract(t+h*7.),w=length(d)-a*.42;return normalize(d+1e-4)*sin(w*70.)*(1.-smoothstep(0.,.07,abs(w)))*(1.-a);}
        ` + q.fragmentShader
      )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        vec2 wp=vNP.xz;
        float dist=length(vViewPosition),nearK=1.-smoothstep(10.,70.,dist);
        vec4 hA=texture2D(uHat,wp*.5),hB=texture2D(uMid,wp*.125+.37),lo=texture2D(uLo,wp/64.),lo2=texture2D(uLo,wp/16.+.2);
        float upn=dot(normalize(vNormal),normalize(vUpV)),flatUp=smoothstep(.9,.985,upn);
        diffuseColor.rgb*=mix(1.,mix(.8,1.18,lo.g)*mix(.88,1.1,lo2.b)*mix(.74,1.2,hA.z*.65+hB.z*.35),uKind.x);
        float low=lo.r*.62+lo2.r*.38-uEdge*smoothstep(.26,.47,abs(vMapUv.x-.5))*.13;
        float hole=uKind.w>0.?(1.-smoothstep(uKind.w-.03,uKind.w,lo2.r+(lo.r-.5)*.25+(hB.z-.5)*.06))*flatUp:0.;
        diffuseColor.rgb*=mix(1.,mix(.5,.8,hA.z),hole);
        float lv=uPud*uKind.z;
        gPud=lv>0.?(1.-smoothstep(lv-.022,lv,low+(hB.z-.5)*.035+(hA.z-.5)*.012))*smoothstep(.9988,.9997,upn):0.;
        gDamp=max(uWet*mix(.72,1.,lo2.g),(1.-smoothstep(lv,lv+.1,low))*step(.001,lv))*flatUp;
        diffuseColor.rgb*=mix(1.,.42,gDamp);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.35+vec3(.012,.011,.009),gPud);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor=mix(mix(mix(.97,.82,hA.w),mix(.34,.56,hA.w),gDamp),.05,gPud);',
        )
        .replace(
          '#include <normal_fragment_maps>',
          `vec2 nn=((hA.xy*2.-1.)*uKind.y+(hB.xy*2.-1.)*.26)*mix(.3,1.,nearK)*mix(1.,.5,gDamp);
        if(hole>.001){vec2 e=vec2(.05,0.);
          vec2 g=vec2(texture2DLodEXT(uLo,(wp+e)/16.+.2,0.).r-texture2DLodEXT(uLo,(wp-e)/16.+.2,0.).r,texture2DLodEXT(uLo,(wp+e.yx)/16.+.2,0.).r-texture2DLodEXT(uLo,(wp-e.yx)/16.+.2,0.).r);
          nn+=(g*22.*hole*(1.-hole)*4.+(hB.xy*2.-1.)*.5*hole);}
        nn*=1.-gPud;
        if(uRain>.02&&dist<32.) nn+=(ring(wp*2.6,uT*1.3)+ring(wp*3.7+9.,uT*1.7))*.2*uRain*max(gPud,gDamp*.2)*(1.-smoothstep(18.,32.,dist));
        nn+=gPud*(.5-vec2(texture2D(uLo,wp/8.+uT*.006).b,texture2D(uLo,wp/8.-uT*.007).a))*.03;
        gN=vec3(nn.x,0.,nn.y);
        normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);`,
        )
        // ban đêm nguồn sáng chính là ánh trăng giả, không cho nó loáng trên đường
        .replace(
          '#include <lights_physical_fragment>',
          '#include <lights_physical_fragment>\nfloat ns=1.-.95*uNight;material.specularColor*=ns;material.specularF90*=ns;',
        )
        .replace(
          '#include <lights_fragment_maps>',
          `#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
          radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*mix(.2,mix(1.,.3,uReflOn),gDamp)*(1.-gPud*uReflOn);
        #endif`,
        )
        // vũng nước soi rõ, nhựa ướt soi nhòe và kéo dài xuống; ảnh soi chỉ đúng với mặt đường cùng độ cao dưới xe
        .replace(
          '#include <tonemapping_fragment>',
          `#include <tonemapping_fragment>
        if(uReflOn>0.&&gDamp>.01){
          vec4 rp=uReflM*vec4(-vViewPosition,1.);vec2 ru=rp.xy/rp.w+gN.xz*vec2(.05,.09);
          float ok=uReflOn*(1.-smoothstep(.1,.5,abs(dot(uPl.xyz,-vViewPosition)+uPl.w))),cs=saturate(dot(normalize(vViewPosition),normalize(vUpV)));
          vec3 a=texture2DLodEXT(uRefl,ru,0.).rgb;
          vec3 b=texture2DLodEXT(uRefl,ru+gN.xz*.1,2.).rgb*.4+texture2DLodEXT(uRefl,ru+vec2(0.,.025),3.).rgb*.35+texture2DLodEXT(uRefl,ru+vec2(0.,.06),4.).rgb*.25;
          a*=a;b*=b;
          gl_FragColor.rgb=mix(gl_FragColor.rgb,a,gPud*ok*mix(.24,1.,pow(1.-cs,3.2)));
          gl_FragColor.rgb+=b*gDamp*(1.-gPud)*ok*(.02+.42*pow(1.-cs,5.));
        }`,
        );
    };
    return shine(s);
  }

  // ---------- Tường, đất: nổi gờ theo ảnh, gặp mưa thì sẫm lại ----------
  const WALL = { ground: [0, 0.3], solid: [0, 0.24], face: [0.03, 0.16], house: [0.03, 0.16], skin: [0.03, 0.2] }; // [độ nổi, phần sẫm lại]
  function wall(m, kind) {
    const [b, k] = WALL[kind];
    if (on.wall && b) {
      m.bumpMap = m.map;
      m.bumpScale = b;
    }
    if (on.road) {
      m.onBeforeCompile = q => {
        q.uniforms.uWet = U.uWet;
        q.fragmentShader =
          'uniform float uWet;\n' +
          q.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb*=1.-${k}*uWet;`);
      };
      m.customProgramCacheKey = () => 'am' + k;
    }
    return m;
  }

  // ---------- 8. Lá cây cho nắng xuyên qua ----------
  // Bề dày tán lá theo hướng nắng = độ sâu điểm này trừ độ sâu chỗ nắng chạm vào đầu tiên trên bản đồ bóng. Chỗ mỏng thì sáng lên.
  function leaf(m) {
    if (!on.leaf) return m;
    const old = m.onBeforeCompile;
    m.onBeforeCompile = q => {
      old.call(m, q);
      q.uniforms.uDeep = U.uDeep;
      q.fragmentShader = ('uniform float uDeep;\n' + q.fragmentShader).replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS>0
        { float thin=.25;
          #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
          vec3 sc=vDirectionalShadowCoord[0].xyz;
          if(sc.x>0.&&sc.x<1.&&sc.y>0.&&sc.y<1.&&sc.z<1.){float q=0.;vec2 e=4./directionalLightShadows[0].shadowMapSize;
            for(int i=0;i<4;i++)q+=exp(-max(0.,sc.z-unpackRGBAToDepth(texture2DLodEXT(directionalShadowMap[0],sc.xy+vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*e,0.)))*uDeep*.22);
            thin=q*.25;}
          #endif
          float fw=saturate(dot(geometryViewDir,-directionalLights[0].direction));
          reflectedLight.directDiffuse+=directionalLights[0].color*thin*(.22+.55*fw*fw+1.3*pow(fw,8.))*BRDF_Lambert(diffuseColor.rgb*vec3(1.5,1.45,.35)+vec3(.03,.035,0.));}
        #endif`,
      );
    };
    m.customProgramCacheKey = () => 'la';
    return m;
  }

  // ---------- Nước sông, kênh: gợn sóng chạy và soi bầu trời ----------
  function river(m) {
    if (!on.river) return m;
    const s = new THREE.MeshStandardMaterial({ map: m.map, color: m.color, roughness: 0.1, metalness: 0 });
    s.onBeforeCompile = q => {
      Object.assign(q.uniforms, { uMid: U.uMid, uT: U.uT, uNight: U.uNight });
      q.vertexShader = ('varying vec3 vNP;\n' + q.vertexShader).replace(
        '#include <worldpos_vertex>',
        'vNP=vec3(mod(modelMatrix[3].x,64.),0.,mod(modelMatrix[3].z,64.))+mat3(modelMatrix)*transformed;\n#include <worldpos_vertex>',
      );
      q.fragmentShader = ('varying vec3 vNP;uniform sampler2D uMid;uniform float uT,uNight;\n' + q.fragmentShader)
        .replace(
          '#include <normal_fragment_maps>',
          `vec2 w1=vNP.xz;
          vec2 wn=(texture2D(uMid,w1*.125+vec2(uT*.021,uT*.013)).xy+texture2D(uMid,w1*.1875-vec2(uT*.017,-uT*.024)).xy+texture2D(uMid,w1*.03125+uT*.004).xy-1.5)
            *mix(.5,.16,smoothstep(8.,160.,length(vViewPosition)));
          normal=normalize(normal+(viewMatrix*vec4(wn.x,0.,wn.y,0.)).xyz);`,
        )
        // nước phù sa sẫm màu, sáng lên chủ yếu nhờ soi trời; ở xa sóng làm mặt nước soi nhòe và bớt chói
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vec3(.34,.35,.44);')
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor=mix(.08,.34,smoothstep(10.,250.,length(vViewPosition)));',
        )
        .replace(
          '#include <lights_physical_fragment>',
          '#include <lights_physical_fragment>\nfloat ns=1.-.9*uNight;material.specularColor*=ns;material.specularF90*=.7*ns;',
        );
    };
    return shine(s);
  }

  // ---------- 6. Bóng mềm: càng xa vật cản càng nhòe ----------
  function pcss() {
    const c = THREE.ShaderChunk.shadowmap_pars_fragment,
      i = c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),
      j = c.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
    THREE.ShaderChunk.shadowmap_pars_fragment =
      c.slice(0, i) +
      `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
      vec2 px=1./shadowMapSize;float ro=fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)))*6.2831853,av=0.,nb=0.;
      // mặt nhận bóng nằm nghiêng so với nắng: độ sâu so sánh phải nghiêng theo, không thì tường tự che mình thành sọc
      vec3 sx=dFdx(shadowCoord.xyz),sy=dFdy(shadowCoord.xyz);float de=sx.x*sy.y-sx.y*sy.x;
      vec2 pb=abs(de)>1e-14?vec2(sy.y*sx.z-sx.y*sy.z,sx.x*sy.z-sy.x*sx.z)/de:vec2(0.),lm=vec2(.0009)*shadowMapSize;pb=clamp(pb,-lm,lm);
      // dò vật cản: mẫu đầu nằm đúng giữa, không thì bóng mỏng bị dò hụt thành chấm trắng
      for(int i=0;i<6;i++){float r=sqrt(float(i)/6.)*9.,a=float(i)*2.3999632+ro;vec2 o=vec2(cos(a),sin(a))*r*px;
        float d=unpackRGBAToDepth(texture2DLodEXT(shadowMap,shadowCoord.xy+o,0.));if(d<shadowCoord.z+dot(o,pb)-.0002){av+=d;nb+=1.;}}
      if(nb>5.5)shadow=0.;
      else if(nb>.5){
        float w=clamp((shadowCoord.z-av/nb)*.035*shadowMapSize.x,1.2,9.);shadow=0.;
        for(int i=0;i<${FINE.soft};i++){float r=sqrt((float(i)+.5)/${FINE.soft}.)*w,a=float(i)*2.3999632+ro*smoothstep(1.5,4.,w);vec2 o=vec2(cos(a),sin(a))*r*px;
          shadow+=step(shadowCoord.z+dot(o,pb)-.00005,unpackRGBAToDepth(texture2DLodEXT(shadowMap,shadowCoord.xy+o,0.)));}
        shadow/=${FINE.soft}.;
      }
    ` +
      c.slice(j);
  }

  // ---------- 5. Bầu trời chiếu lên vật bóng ----------
  const lit = new Set(), // vật liệu soi bầu trời: đường, nước, vỏ xe
    GLOW = new THREE.Color();
  let env = null,
    pm = null,
    dome = null,
    envAt = 0,
    envKey = [];
  const shine = m => {
    lit.add(m);
    if (env) m.envMap = env.texture;
    return m;
  };
  function envUp(gl, { u, dome: D }, t) {
    const key = [...u.sun.value.toArray(), u.cloud.value, ...u.hor.value.toArray(), ...u.top.value.toArray()],
      d = Math.max(...key.map((v, i) => Math.abs(v - (envKey[i] ?? 9))));
    // trời đổi từ từ thì 2 giây tính lại một lần, đổi đột ngột (bấm Y) thì tính lại ngay
    if (d < 0.005 || (d < 0.1 && t - envAt < 2000)) return;
    envAt = t;
    envKey = key;
    if (!dome) {
      pm = new THREE.PMREMGenerator(gl);
      dome = new THREE.Scene();
      dome.add(
        new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), D.material),
        // Nền đất phải là BackSide: mỗi lần tính lại, three.js tạo rồi hủy một vật liệu nền kiểu này. Có sẵn một cái cùng kiểu thì
        // chương trình của nó còn được giữ, không thì cứ 2 giây máy lại biên dịch shader một lần và hình khựng.
        new THREE.Mesh(new THREE.CircleGeometry(48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide })),
      );
      dome.children[1].rotation.x = Math.PI / 2;
      dome.children[1].position.y = -3;
    }
    dome.children[1].material.color.copy(u.hor.value).multiplyScalar(0.35);
    // trời xanh soi trên vỏ xe nhạt màu hơn trời nhìn thẳng, không thì xe đen thành xe xanh; ban đêm thêm ánh đèn phố ở chân trời
    const top = u.top.value.clone(),
      hor = u.hor.value.clone(),
      old = env;
    u.top.value.lerp(hor, 0.45);
    for (const q of [u.top.value, u.hor.value])
      q.lerp(GLOW.setScalar(q.r * 0.3 + q.g * 0.6 + q.b * 0.1), 0.45 * smooth((q.b - q.r) * 5));
    u.hor.value.add(GLOW.setRGB(0.4, 0.32, 0.22).multiplyScalar(night.v));
    env = pm.fromScene(dome, 0, 0.1, 100);
    u.top.value.copy(top);
    u.hor.value.copy(hor);
    old?.dispose();
    for (const m of lit) m.envMap = env.texture;
  }
  // Ảnh xe trong menu chụp với ánh sáng phòng chụp: still(ảnh phòng chụp) trước khi chụp, still() sau khi chụp
  const still = e => {
    if (env) for (const m of lit) m.envMap = e || env.texture;
  };

  // ---------- 7. Ảnh soi gương qua mặt đường ----------
  let rr = null;
  const rc = new THREE.PerspectiveCamera(),
    pn = new THREE.Vector3(),
    pl = new THREE.Plane(),
    pv = new THREE.Plane(),
    eye = new THREE.Vector3(),
    flip = m4(),
    flipX = m4().makeScale(-1, 1, 1),
    half = m4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  // mặt phẳng đường dưới xe; pitch dương là lên dốc
  function plane(x, y, z, h, pitch, cam) {
    const s = Math.sin(pitch);
    pn.set(-Math.sin(h) * s, Math.cos(pitch), -Math.cos(h) * s);
    pl.normal.copy(pn);
    pl.constant = -(pn.x * x + pn.y * y + pn.z * z);
    pv.copy(pl).applyMatrix4(cam.matrixWorldInverse);
    U.uPl.value.set(pv.normal.x, pv.normal.y, pv.normal.z, pv.constant);
  }
  // Ảnh soi bỏ những thứ có vẽ cũng không thấy: nằm sát mặt đường, ở xa, hoặc quá nhỏ so với khoảng cách. Chợ Trung An có mấy trăm
  // bảng hiệu, mỗi bảng một lệnh vẽ; không bỏ bớt thì lúc mưa bộ xử lý phải làm gấp đôi, co độ nét cũng không đỡ.
  const ball = new THREE.Sphere(),
    box = new THREE.Box3();
  function worth(o) {
    const g = o.geometry,
      { x, y, z } = pl.normal;
    const d = ball
      .copy(o.boundingSphere || g.boundingSphere)
      .applyMatrix4(o.matrixWorld)
      .distanceToPoint(eye);
    // đèn xe, đèn giao thông nhỏ mà sáng, soi trên đường ướt rất rõ nên giữ xa gấp năm
    if (d > FINE.far || ball.radius < d * FINE.tiny * (o.material.isMeshBasicMaterial ? 0.2 : 1)) return false;
    if (o.isInstancedMesh) return true;
    if (!g.boundingBox) g.computeBoundingBox();
    const { min, max } = box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    // điểm cao nhất so với mặt đường; vỉa hè cao 15 đến 20 cm thì chỉ soi khi ở gần. Viết ngược để khối có tọa độ hỏng (NaN) vẫn được vẽ
    return !(pl.constant + x * (x > 0 ? max.x : min.x) + y * max.y + z * (z > 0 ? max.z : min.z) <= (d < 30 ? 0.05 : 0.4));
  }
  function reflect(gl, scene, cam, hide) {
    const s = gl.getDrawingBufferSize(v2),
      w = Math.round(s.x * RES * FINE.mirror),
      h = Math.round(s.y * RES * FINE.mirror);
    if (!rr || rr.width !== w || rr.height !== h) {
      rr?.dispose();
      rr = screen(w, h, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      U.uRefl.value = rr.texture;
    }
    rc.copy(cam, false);
    rc.matrixAutoUpdate = rc.matrixWorldAutoUpdate = false; // ma trận đặt tay ở dưới, copy vừa bật lại hai cờ này
    rc.far = FINE.far;
    rc.updateProjectionMatrix();
    // lật máy quay qua mặt đường; lật thêm trục x của máy quay để chiều các mặt không bị đảo
    const { x, y, z } = pl.normal,
      d = -2 * pl.constant;
    flip.set(
      1 - 2 * x * x,
      -2 * x * y,
      -2 * x * z,
      d * x,
      -2 * x * y,
      1 - 2 * y * y,
      -2 * y * z,
      d * y,
      -2 * x * z,
      -2 * y * z,
      1 - 2 * z * z,
      d * z,
      0,
      0,
      0,
      1,
    );
    rc.matrixWorld.multiplyMatrices(flip, cam.matrixWorld).multiply(flipX);
    rc.matrixWorldInverse.copy(rc.matrixWorld).invert();
    // cắt bỏ mọi thứ nằm dưới mặt đường (mặt cắt gần của máy quay đặt trùng mặt đường)
    pv.copy(pl);
    pv.constant -= 0.02;
    pv.applyMatrix4(rc.matrixWorldInverse);
    const e = rc.projectionMatrix.elements,
      { normal: n, constant: k } = pv,
      q = 2 / ((n.x * (Math.sign(n.x) + e[8])) / e[0] + (n.y * (Math.sign(n.y) + e[9])) / e[5] - n.z + (k * (1 + e[10])) / e[14]);
    e[2] = n.x * q;
    e[6] = n.y * q;
    e[10] = n.z * q + 1;
    e[14] = k * q;
    rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();
    U.uReflM.value.copy(half).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse).multiply(cam.matrixWorld);
    const was = hide.map(o => o.visible),
      F = THREE.Frustum.prototype,
      { intersectsObject } = F,
      auto = gl.shadowMap.autoUpdate;
    for (const o of hide) o.visible = false;
    eye.setFromMatrixPosition(cam.matrixWorld);
    F.intersectsObject = function (o) {
      return intersectsObject.call(this, o) && worth(o);
    };
    gl.shadowMap.autoUpdate = false; // dùng lại bóng của khung trước; tính bóng ở đây thì những thứ vừa bỏ sẽ mất bóng
    gl.setRenderTarget(rr);
    gl.clear();
    gl.render(scene, rc);
    gl.shadowMap.autoUpdate = auto;
    F.intersectsObject = intersectsObject;
    hide.forEach((o, i) => (o.visible = was[i]));
  }

  // ---------- 9. Hạt: nước văng theo bánh xe, mưa, giọt bắn trên đường ----------
  const drops = (o, uniforms, vertexShader, fragmentShader, order) => {
    o.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
      uniforms,
      vertexShader,
      fragmentShader: fragmentShader + '\n#include <colorspace_fragment>\n}',
    });
    o.frustumCulled = false;
    o.renderOrder = order;
    return o;
  };
  // Vệt mưa và tia nước là dải hẹp luôn quay về phía mắt, dày theo khoảng cách nên màn hình nét mấy nhìn cũng như nhau
  // (nét vẽ có sẵn của WebGL chỉ dày 1 điểm ảnh, màn hình nét cao gần như không thấy). e: từ mắt tới hạt, l: chiều dài vệt, k: bề dày
  const strip = () => {
    const g = new THREE.InstancedBufferGeometry();
    g.setIndex([0, 1, 2, 2, 1, 3]);
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); // x: hai mép, y: hai đầu
    return g;
  };
  const STRIP = `varying float x;
    vec4 dai(vec3 e,vec3 l,float k){x=position.x;e+=l*position.y+normalize(cross(e,l))*x*max(.0012,length(e)*k);
      return projectionMatrix*vec4(mat3(viewMatrix)*e,1.);}`;
  // Nước văng có hai loại: tia nước và bụi nước (đốm mờ). Đường bay tính trong shader.
  const jet = { n: 3000, i: 0 },
    fog = { n: 500, i: 0 };
  function spray(scene) {
    const geo = (k, g, at, T) => {
      k.pos = new T(new Float32Array(k.n * 3), 3).setUsage(THREE.DynamicDrawUsage); // chỗ sinh ra
      k.vel = new T(new Float32Array(k.n * 4), 4).setUsage(THREE.DynamicDrawUsage); // vận tốc và lúc sinh ra
      k.u = { t: { value: 0 }, px: { value: 600 }, col: { value: new THREE.Color() } };
      return g.setAttribute(at, k.pos).setAttribute('vel', k.vel);
    };
    jet.o = drops(
      new THREE.Mesh(geo(jet, strip(), 'p0', THREE.InstancedBufferAttribute)),
      jet.u,
      `attribute vec3 p0;attribute vec4 vel;uniform float t;varying float a;${STRIP}
      void main(){float s=t-vel.w,u=s/.5;vec3 d=vel.xyz*s-vec3(0.,4.9*s*s,0.);
        a=u<0.||u>1.||d.y<-.05?0.:(1.-u*u)*(.35+.65*fract(vel.w*131.));
        gl_Position=a>0.?dai(p0-cameraPosition+d,(vel.xyz-vec3(0.,9.8*s,0.))*.02,.0006):vec4(2.,2.,2.,1.);}`,
      'uniform vec3 col;varying float a,x;void main(){gl_FragColor=vec4(col*.6+.4,a*(1.-x*x));',
      3,
    );
    fog.o = drops(
      new THREE.Points(geo(fog, new THREE.BufferGeometry(), 'position', THREE.BufferAttribute)),
      fog.u,
      `attribute vec4 vel;uniform float t,px;varying float a;
      void main(){float s=t-vel.w,u=s/1.1;a=u<0.||u>1.?0.:(1.-u)*smoothstep(0.,.08,u)*.15;
        vec4 v=viewMatrix*vec4(position+vel.xyz*(1.-exp(-1.4*s))/1.4,1.);
        gl_Position=a>0.?projectionMatrix*v:vec4(2.,2.,2.,1.);gl_PointSize=clamp(px*(.25+1.2*u)/-v.z,1.,240.);}`,
      'uniform vec3 col;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(col,exp(-r*r*16.)*(1.-smoothstep(.35,.5,r))*a);',
      3,
    );
    scene.add(jet.o, fog.o);
  }
  function put(k, x, y, z, a, b, c, t) {
    const i = k.i++ % k.n;
    k.pos.setXYZ(i, x, y, z);
    k.vel.setXYZW(i, a, b, c, t);
    k.pos.needsUpdate = k.vel.needsUpdate = true;
  }
  const wv = new THREE.Vector3(),
    R = (a, b) => a + Math.random() * (b - a);
  function emit(M, v, h, t, dt, wheels) {
    const wet = U.uWet.value,
      sh = Math.sin(h),
      ch = Math.cos(h),
      f = Math.min(1.6, 0.35 + v / 14);
    for (const [wx, wz] of wheels) {
      const { x, y, z } = wv.set(wx, 0.04, wz).applyMatrix4(M),
        pud = lowAt(x, z) < U.uPud.value + 0.02, // bánh đang cán vũng nước
        o = Math.sign(wx) || (Math.random() < 0.5 ? 1 : -1);
      // trục x của xe là (cos h, -sin h), hướng đi là (sin h, cos h); go: bị kéo theo xe, side: văng ngang, up: văng lên
      const out = (k, n, go, side, up) => {
        for (n = Math.min(60, Math.floor(n + Math.random())); n > 0; n--) {
          const g = v * R(...go),
            q = R(...side) * (Math.random() < 0.85 ? o : -o),
            b = Math.random() * 0.35;
          put(
            k,
            x - sh * b + ch * o * 0.1,
            y,
            z - ch * b - sh * o * 0.1,
            sh * g + ch * q,
            R(...up) * f,
            ch * g - sh * q,
            t - Math.random() * dt,
          );
        }
      };
      if (pud) out(jet, v * dt * 34, [0.25, 0.75], [0.5, 1.2 + v / 4.5], [0.5, 3.6]);
      out(jet, v * dt * 9 * wet, [0.3, 0.8], [0, 0.5 + v / 12], [0.3, 2.4]);
      out(fog, v * dt * (pud ? 2.4 : 1.1) * wet, [0.35, 0.7], [0, 0.3 + v / 14], [0.2, 1.1]);
    }
  }
  // Mưa và giọt bắn: vị trí tính trong shader theo máy quay, không tốn công của bộ xử lý và không rung ở tọa độ lớn. u: số dùng chung của bầu trời
  const RB = [34, 15, 34], // hộp mưa quanh máy quay, mét
    SB = 26; // vùng có giọt bắn quanh máy quay, mét
  function rain(u) {
    const r = rng(77),
      rnd = n => Float32Array.from({ length: n }, () => r()),
      G = new THREE.Group();
    G.add(
      drops(
        new THREE.Mesh(strip().setAttribute('s', new THREE.InstancedBufferAttribute(rnd(4 * (touch ? 2500 : 10000)), 4))),
        {
          t: U.uT,
          amt: U.uRain,
          off: { value: new THREE.Vector3() },
          vel: { value: new THREE.Vector3() },
          near: { value: 0.5 },
          col: u.hor,
        },
        `attribute vec4 s;uniform float t,amt,near;uniform vec3 off,vel;varying float a;${STRIP}
        void main(){vec3 B=vec3(${RB.map(v => v.toFixed(1)).join()}),w=vec3(1.4,-10.5,.9)*(.75+.5*fract(s.w*37.)),p=mod(s.xyz*B+w*t-off,B)-B*.5+vec3(0.,2.5,0.);
          float d=length(p);a=step(s.w,amt)*smoothstep(near,near+1.6,d)*(1.-smoothstep(8.,17.,d))*(.35+.65*fract(s.w*91.));
          gl_Position=a>0.?dai(p,(w-vel)*.026,.0008):vec4(2.,2.,2.,1.);}`,
        'uniform vec3 col;varying float a,x;void main(){gl_FragColor=vec4(col*.55+.3,a*.5*(1.-x*x));',
        4,
      ),
      drops(
        new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rnd(2700), 3))),
        {
          t: U.uT,
          amt: U.uRain,
          off: { value: new THREE.Vector3() },
          nr: { value: new THREE.Vector3(0, 1, 0) },
          px: { value: 900 },
          col: u.hor,
        },
        `uniform float t,amt,px;uniform vec3 off,nr;varying float a,l;
        void main(){float q=t/(.22+.12*position.z)+position.x*9.,k=floor(q);l=fract(q);
          vec2 p=mod(fract(vec2(position.x+k*.6180,position.y+k*.7549))*${SB.toFixed(1)}-off.xz,${SB.toFixed(1)})-${(SB / 2).toFixed(1)};
          vec4 v=vec4(mat3(viewMatrix)*vec3(p.x,.03-(off.y+nr.x*p.x+nr.z*p.y)/nr.y,p.y),1.);a=step(position.z,amt*1.1)*(1.-smoothstep(7.,13.,length(p)));
          gl_Position=a>0.?projectionMatrix*v:vec4(2.,2.,2.,1.);gl_PointSize=clamp(px*.09/-v.z,2.,40.);}`,
        `uniform vec3 col;varying float a,l;void main(){float r=length((gl_PointCoord-vec2(.5,.62))*vec2(1.,1.5));
          float k=(1.-smoothstep(0.,.09,abs(r-.42*l)))*(1.-l)+(1.-smoothstep(0.,.1,length(gl_PointCoord-vec2(.5,.62-.5*l*(1.-l)*2.))))*(1.-l);
          gl_FragColor=vec4(col*.6+.3,k*a*.55);`,
        4,
      ),
    );
    return G;
  }
  function rainStep(G, p, vx, vz, inside, px) {
    const [A, B] = G.children.map(q => q.material.uniforms);
    A.off.value.set(modv(p.x, RB[0]), modv(p.y, RB[1]), modv(p.z, RB[2]));
    A.vel.value.set(vx, 0, vz);
    A.near.value = inside ? 2.2 : 0.5; // ngồi trong xe thì mưa không rơi trong khoang
    B.off.value.set(modv(p.x, SB), pl.distanceToPoint(p), modv(p.z, SB));
    B.nr.value.copy(pl.normal);
    B.px.value = px;
  }

  // ---------- 4, 10. Bóng kẽ và tia nắng ----------
  const S = {
      tD: { value: null }, // độ sâu
      tC: { value: null }, // ảnh màu
      tL: { value: null }, // độ sâu thu nhỏ bốn lần
      tH: { value: null }, // bóng kẽ, tia nắng ở nửa cỡ
      tS: { value: null }, // bản đồ bóng
      uP: { value: new THREE.Vector4() },
      uOff: { value: new THREE.Vector2() },
      uPx: { value: new THREE.Vector2() },
      uSM: { value: m4() },
      uL: { value: new THREE.Vector3() },
      uLC: { value: new THREE.Color() },
      uVol: { value: 0 },
      uAO: { value: 0 },
      uOwn: { value: 1 }, // phần bóng kẽ trên xe mình: ngồi trong xe thì giảm, không thì buồng lái tối đen
      uDir: { value: new THREE.Vector2() },
      uMB: { value: m4() },
      uCar: { value: m4() },
      uBox: { value: new THREE.Vector3() },
      uBoxC: { value: new THREE.Vector3() },
      uShut: { value: 0 },
      uGrade: { value: 0 },
      uLift: { value: new THREE.Vector3() },
      uGain: { value: new THREE.Vector3(1, 1, 1) },
      uSat: { value: 1 },
      uCon: { value: 0 },
      uT: U.uT,
    },
    tri = new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    ),
    fm = new THREE.Mesh(tri),
    fs = new THREE.Scene().add(fm),
    fc = new THREE.Camera();
  fm.frustumCulled = false;
  const pass = (frag, more) =>
    new THREE.ShaderMaterial({
      uniforms: S,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      vertexShader: 'varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'precision highp sampler2D;varying vec2 uv0;\n' + frag, // ảnh độ sâu phải đọc đủ chính xác
      ...more,
    });
  const VIEW = `uniform sampler2D tD;uniform vec4 uP;uniform vec2 uOff,uPx;
    float vz(vec2 u){float d=textureLod(tD,u,0.).r;return uP.z*uP.w/(uP.w-d*(uP.w-uP.z));}
    vec3 at(vec2 u,float z){return vec3((u*2.-1.+uOff)/uP.xy*z,-z);}
    vec3 vp(vec2 u){u=(floor(u/uPx)+.5)*uPx;return at(u,vz(u));} // luôn đọc đúng tâm điểm ảnh, không thì tường nghiêng bị sọc
    float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    `;
  // Độ sâu thu nhỏ bốn lần. Các mẫu dò bóng kẽ nằm rải rác, đọc thẳng ảnh độ sâu cỡ đầy đủ thì phần này chậm gấp mấy lần.
  // Mỗi điểm giữ độ sâu của đúng một điểm ảnh gốc, hai kênh cuối ghi độ sâu tới 300 m
  const lowPass = pass(
    VIEW +
      `void main(){vec2 p=min(floor(gl_FragCoord.xy)*4.+1.5,vec2(textureSize(tD,0))-.5);
      float q=clamp(vz(p*uPx)/300.,0.,1.);gl_FragColor=vec4(0.,0.,floor(q*255.)/255.,fract(q*255.));}`,
  );
  const aoPass = pass(
    VIEW +
      `#include <packing>
    uniform sampler2D tS,tL;uniform mat4 uSM;uniform vec3 uL;
    vec3 lp(vec2 u){ivec2 m=textureSize(tL,0)-1,c=clamp(ivec2(u/uPx)/4,ivec2(0),m);vec4 q=texelFetch(tL,c,0);
      return at((vec2(c*4)+1.5)*uPx,(q.b+q.a/255.)*300.);}
    // 16 mức xếp theo ô 4x4; bộ lọc phía sau phủ đúng một chu kỳ nên không để lại vân
    const float BAY[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
    void main(){ivec2 gp=ivec2(gl_FragCoord.xy)&3;float j=(BAY[gp.y*4+gp.x]+.5)/16.;
      vec2 uc=(vec2(ivec2(gl_FragCoord.xy)*2)+.5)*uPx;float z=vz(uc);vec3 p=at(uc,z);
      float ao=1.;
      if(z<140.){
        vec3 a=vp(uc+vec2(uPx.x,0.))-p,b=p-vp(uc-vec2(uPx.x,0.)),c=vp(uc+vec2(0.,uPx.y))-p,d=p-vp(uc-vec2(0.,uPx.y));
        vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float R=mix(1.15,2.4,smoothstep(8.,70.,z)),r=min(R*uP.y*.5/z,.16),s=0.,R2=R*R;
        for(int i=0;i<${FINE.ao};i++){float k=(float(i)+.3+j*.7)/${FINE.ao}.,an=float(i)*2.3999632+j*6.2831853;
          vec3 v=lp(uc+vec2(cos(an)*uP.x/uP.y,sin(an))*k*r)-p;float vv=dot(v,v),f=max(R2-vv,0.);s+=f*f*f*max((dot(v,n)-.012-z*.0016)/(vv+.01),0.);}
        ao=mix(max(0.,1.-s*5.2*R/(R2*R2*R2*${FINE.ao}.)),1.,smoothstep(90.,140.,z));
      }
      // đi từng bước dọc tia nhìn, bước nào không bị che nắng thì cộng thêm sáng
      float vol=0.;vec3 e=normalize(p);float L=min(length(p),90.),st=L/${FINE.ray}.,h=dot(e,uL);
      for(int i=0;i<${FINE.ray};i++){vec4 c=uSM*vec4(e*(float(i)+j)*st,1.);float l=1.;
        if(all(greaterThan(c.xyz,vec3(.002)))&&all(lessThan(c.xyz,vec3(.998))))l=step(c.z-.0006,unpackRGBAToDepth(textureLod(tS,c.xy,0.)));
        vol+=l*exp(-float(i)*st*.012);}
      vol=vol/${FINE.ray}.*(1.-exp(-L*.022))*(.1+.9*pow(max(.5+.5*h,0.),10.)+1.4*pow(max(h,0.),60.));
      float q=clamp(z/300.,0.,1.);gl_FragColor=vec4(ao,clamp(vol*.5,0.,1.),floor(q*255.)/255.,fract(q*255.));
    }`,
  );
  const blurPass = pass(
    `uniform sampler2D tH;uniform vec2 uDir;
    float dz(vec4 c){return c.b+c.a/255.;}
    void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(tH,0)-1,d=ivec2(uDir);vec4 c=texelFetch(tH,p,0);float z=dz(c),w=1.;vec2 s=c.rg;
      for(int i=1;i<3;i++)for(int k=-1;k<2;k+=2){vec4 q=texelFetch(tH,clamp(p+d*i*k,ivec2(0),m),0);float e=(i==2?.5:1.)*max(0.,1.-abs(dz(q)-z)*900./(1.+z*60.));s+=q.rg*e;w+=e;}
      gl_FragColor=vec4(s/w,c.ba);}`,
  );
  // Ghép: nhân bóng kẽ, cộng tia nắng. Kênh a ghi chỗ nào là xe mình để lớp nhòe chuyển động chừa ra
  const mixPass = pass(
    VIEW +
      `uniform sampler2D tC,tH;uniform float uAO,uVol,uOwn;uniform vec3 uLC,uBox,uBoxC;uniform mat4 uCar;
    void main(){
      vec3 col=texture2D(tC,uv0).rgb;float z=vz(uv0);
      vec3 k=(uCar*vec4(at(uv0,z),1.)).xyz-uBoxC;float own=all(lessThan(abs(k),uBox))?1.:0.;
      if(uAO+uVol>0.){
        col*=col;
        float zq=clamp(z/300.,0.,1.),w=0.;vec2 s=vec2(0.),q=(gl_FragCoord.xy-.5)*.5,fr=fract(q);ivec2 hs=textureSize(tH,0);
        for(int i=0;i<4;i++){ivec2 o=ivec2(i&1,i>>1);vec4 h=texelFetch(tH,clamp(ivec2(floor(q))+o,ivec2(0),hs-1),0);
          vec2 b=mix(1.-fr,fr,vec2(o));float e=(b.x*b.y+.001)*max(.002,1.-abs(h.b+h.a/255.-zq)*600./(1.+zq*60.));s+=h.rg*e;w+=e;}
        s/=w;
        col*=mix(1.,mix(s.r,1.,smoothstep(.25,1.1,dot(col,vec3(.3,.6,.1)))*.55),uAO*mix(1.,uOwn,own));
        col=sqrt(col*(1.-min(.55,s.g*uVol*.7))+uLC*s.g*2.*uVol);
      }
      gl_FragColor=vec4(col,own);}`,
  );
  // ---------- 11, 12. Nhòe chuyển động, màu phim ----------
  const endPass = pass(
    VIEW +
      `uniform sampler2D tC;uniform mat4 uMB;uniform float uShut,uGrade,uSat,uT,uCon;uniform vec3 uLift,uGain;
    void main(){
      vec4 c=texture2D(tC,uv0);vec3 col=c.rgb;
      if(c.a<.5&&uShut>0.){vec4 q=uMB*vec4(vec3(uv0,textureLod(tD,uv0,0.).r)*2.-1.,1.);vec2 v=(uv0-(q.xy/q.w*.5+.5))*uShut;
        float l=length(v);v*=min(1.,.045/max(l,1e-5));
        if(l>uPx.x*.75){float j=ign(gl_FragCoord.xy)-.5,w=1.;
          for(int i=0;i<10;i++){vec4 s=textureLod(tC,uv0+v*((float(i)+.5+j)/10.-.5),0.);float k=1.-s.a;col+=s.rgb*k;w+=k;}col/=w;}}
      if(uGrade>0.){
        vec3 g=mix(vec3(dot(col,vec3(.299,.587,.114))),col,uSat);
        g=g*uGain+uLift*(1.-g)*(1.-g);
        g=mix(g,g*g*(3.-2.*g),uCon);
        vec2 p=uv0-.5;g*=1.-dot(p,p)*.42;
        col=g+(ign(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014;
      }
      gl_FragColor=vec4(col,1.);}`,
  );
  // Màu phim theo độ cao mặt trời: [độ cao, nâng vùng tối, nhân vùng sáng, độ tươi, độ tương phản]
  const LOOK = [
    [-8, [0.024, 0.03, 0.052], [1.26, 1.23, 1.2], 0.98, 0.1],
    [0, [0.028, 0.018, 0.04], [1.07, 0.99, 0.93], 0.98, 0.32],
    [12, [0.02, 0.018, 0.034], [1.08, 1, 0.91], 1.06, 0.32],
    [35, [0.02, 0.026, 0.036], [1.1, 1.06, 1], 1.14, 0.34],
    [90, [0.02, 0.026, 0.036], [1.1, 1.06, 1.01], 1.12, 0.3],
  ];
  function grade(alt, rain) {
    let i = 0;
    while (i < LOOK.length - 2 && LOOK[i + 1][0] < alt) i++;
    const [a, b] = [LOOK[i], LOOK[i + 1]],
      f = clamp((alt - a[0]) / (b[0] - a[0]), 0, 1),
      mix = (x, y) => x + (y - x) * f;
    S.uLift.value.fromArray(a[1].map((v, n) => mix(v, b[1][n])));
    S.uGain.value.fromArray(a[2].map((v, n) => mix(v, b[2][n])));
    S.uSat.value = mix(a[3], b[3]) - rain * 0.12;
    S.uCon.value = mix(a[4], b[4]);
  }

  // ---------- Độ phân giải tự co ----------
  // Máy không kịp 60 khung hình mỗi giây thì vẽ nhỏ lại rồi phóng lên. Được một lúc thì thử nét lại; thử mà vẫn chậm thì lần sau
  // chờ lâu gấp ba. Co hết cỡ mà không nhanh hơn (trình duyệt tự giới hạn 30 khung hình, hoặc nghẽn ở bộ xử lý) thì trả về nét như cũ.
  const STEPS = [1, 0.875, 0.75, 0.625, 0.5];
  let RES = 1;
  const P = { avg: 16.7, last: 0, slow: 0, fast: 0, at: 0, top: 0, hold: 0, off: 120, wait: 20, up: false };
  function pace(t) {
    const d = t - P.last;
    P.last = t;
    if (d <= 0 || d > 250) return; // vừa đứng hình để dựng cảnh, hoặc vừa quay lại tab
    P.avg += (d - P.avg) * 0.06;
    if (api.look) {
      RES = 1;
      return;
    }
    const i = STEPS.indexOf(RES),
      s = (t - P.at) / 1000, // giây, kể từ lần đổi cỡ gần nhất
      go = (k, up) => {
        RES = STEPS[k];
        P.at = t;
        P.slow = P.fast = 0;
        P.up = up;
      };
    P.slow = P.avg > 19 ? P.slow + d / 1000 : 0;
    P.fast = P.avg < 17.4 ? P.fast + d / 1000 : 0;
    if (P.slow > 1.2 && s > 2 && t > P.hold) {
      if (i < STEPS.length - 1) {
        if (!i || s > 8) P.top = P.avg; // lúc bắt đầu co
        if (P.up && s < 15) P.wait = Math.min(600, P.wait * 3);
        go(i + 1, false);
      } else if (P.avg > P.top * 0.85) {
        go(0, false);
        P.hold = t + P.off * 1000;
        P.off = Math.min(1800, P.off * 3);
      }
    } else if (i && P.fast > 6 && s > P.wait) go(i - 1, true);
  }

  // ---------- Ghép thành một khung hình ----------
  let A = null,
    B = null,
    H1 = null,
    H2 = null,
    LD = null;
  const ldr = (w, h, o) => {
    const r = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, ...o });
    r.texture.internalFormat = 'RGBA8';
    return r;
  };
  // Ảnh trung gian nhưng nén sáng và đổi màu sRGB y như vẽ thẳng ra màn hình: three.js r158 chỉ làm vậy với ảnh của kính thực tế ảo
  const screen = (w, h, o) => {
    const r = ldr(w, h, { depthBuffer: true, ...o });
    r.isXRRenderTarget = true;
    r.texture.colorSpace = THREE.SRGBColorSpace;
    return r;
  };
  const deep = (w, h) => screen(w, h, { samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
  function size(gl) {
    const s = gl.getDrawingBufferSize(v2),
      w = Math.round(s.x * RES),
      h = Math.round(s.y * RES);
    if (A && A.width === w && A.height === h) return;
    for (const r of [A, B, H1, H2, LD]) r?.dispose();
    A = deep(w, h);
    B = ldr(w, h);
    H1 = ldr(w >> 1, h >> 1);
    H2 = ldr(w >> 1, h >> 1);
    LD = ldr(Math.ceil(w / 4), Math.ceil(h / 4), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  }
  const draw = (gl, m, to) => {
    fm.material = m;
    gl.setRenderTarget(to);
    gl.render(fs, fc);
  };
  // Vài bản Safari cũ trả sai độ sâu của ảnh khử răng cưa. Vẽ thử một tấm ở độ sâu biết trước rồi đọc lại,
  // sai thì tắt các hiệu ứng cần độ sâu, phần còn lại vẫn chạy.
  function depthOK(gl) {
    const a = deep(4, 4),
      b = ldr(4, 4),
      o = new Uint8Array(4);
    gl.setRenderTarget(a);
    gl.clear();
    draw(
      gl,
      pass('void main(){gl_FragColor=vec4(1.);}', {
        depthTest: true,
        depthWrite: true,
        vertexShader: 'void main(){gl_Position=vec4(position.xy,.5,1.);}',
      }),
      a,
    );
    S.tD.value = a.depthTexture;
    draw(gl, pass('uniform sampler2D tD;void main(){gl_FragColor=vec4(texture2D(tD,uv0).r);}'), b);
    gl.readRenderTargetPixels(b, 1, 1, 1, 1, o);
    gl.setRenderTarget(null);
    a.dispose();
    b.dispose();
    return Math.abs(o[0] / 255 - 0.75) < 0.02;
  }
  // Khối bao và vị trí bánh của xe mình, lấy từ số đo trong rides.js (gốc là giữa trục sau)
  const TALL = { car: 1.5, paint: 3.65, moto: 1.75 },
    shape = V =>
      (V.shape ||= {
        box: [V.half + 0.3, TALL[V.key] / 2, (V.nose - V.tail) / 2 + 0.08],
        mid: [0, TALL[V.key] / 2 + 0.02, (V.nose + V.tail) / 2],
        wheels: (V.key === 'moto' ? [0] : [0.15 - V.half, V.half - 0.15]).flatMap(x => [
          [x, 0],
          [x, V.WB],
        ]),
      });
  let wetV = 0,
    pudV = 0,
    roofV = 0,
    setBy = false; // đường ướt khô do lựa chọn trời đặt sẵn
  // Mưa thì đường ướt dần trong 40 giây, vũng đầy dần trong 2 phút; tạnh thì đường khô sau 15 phút, vũng cạn sau 40 phút
  function soak(dt, real, roof) {
    const { rain } = real,
      fixed = real.soak != null;
    if (fixed) [wetV, pudV] = real.soak ? [1, 0.44] : [0, 0];
    else if (setBy) wetV = pudV = 0;
    setBy = fixed;
    if (!fixed) {
      wetV += clamp((rain > 0.05 ? 1 : 0) - wetV, -dt / 900, dt / 40);
      pudV += clamp((rain > 0.3 ? 0.3 + rain * 0.25 : 0) - pudV, -dt / 2400, dt / 120);
    }
    roofV += clamp((roof ? 1 : 0) - roofV, -dt, dt); // vào hầm thì khô
    U.uWet.value = (api.fake?.wet ?? wetV) * (1 - roofV);
    U.uPud.value = (api.fake?.pud ?? pudV) * (1 - roofV);
    U.uRain.value = rain * (1 - roofV);
  }
  const prev = m4(),
    vpm = m4(),
    at0 = new THREE.Vector3(),
    fogC = new THREE.Color();
  let tested = false,
    wasWet = false,
    had = false;
  // Thay cho gl.render(scene, cam). o: { gl, scene, cam, sky, t, dt, real: trời do REAL.sky trả về, inside: đang ngồi trong xe, roof: đang trong hầm,
  // ride: dòng của xe trong RIDES, car: { x, z, h, v }, g: khối ba chiều của xe, y, pitch: độ cao và độ dốc mặt đường dưới xe }
  function ve(o) {
    const { gl, scene, cam, sky, t, dt, real, car: c } = o,
      Q = shape(o.ride),
      v = Math.abs(c.v),
      light = touch || api.look === 2 || !gl.capabilities.isWebGL2;
    if (on.spray && !jet.o) spray(scene);
    if (!light && !tested) {
      tested = true;
      if (!depthOK(gl)) {
        on.ao = on.vol = on.blur = 0;
        console.warn('Máy này không đọc được độ sâu, tắt bóng kẽ, tia nắng và nhòe chuyển động');
      }
    }
    pace(t);
    soak(dt, real, o.roof);
    U.uT.value = (t / 1000) % 1000;
    U.uNight.value = night.v;
    U.uDeep.value = sky.sun.shadow.camera.far - sky.sun.shadow.camera.near;
    cam.updateMatrixWorld();
    if (on.sky) envUp(gl, sky, t);
    plane(c.x, o.y, c.z, c.h, o.pitch, cam);
    const E = cam.projectionMatrix.elements,
      px = (gl.getDrawingBufferSize(v2).y * (light ? 1 : RES) * E[5]) / 2; // một vật cao 1 m cách 1 m thì cao mấy điểm ảnh
    sky.rain.visible = U.uRain.value > 0.02;
    if (sky.rain.visible) rainStep(sky.rain, cam.position, Math.sin(c.h) * c.v, Math.cos(c.h) * c.v, o.inside, px);
    if (jet.o) {
      for (const k of [jet, fog]) {
        k.u.t.value = U.uT.value;
        k.u.px.value = px;
        k.u.col.value
          .copy(sky.u.hor.value)
          .multiplyScalar(0.7)
          .addScalar(0.1 * (1 - night.v));
      }
      // ngồi trong ô tô thì không thấy bánh xe mình, mà hạt nước lại bay lọt vào khoang
      if (U.uWet.value > 0.15 && v > 2.5 && (!o.inside || o.ride.key === 'moto'))
        emit(o.g.matrixWorld, v, c.h, U.uT.value, dt, Q.wheels);
    }
    if (light) return gl.render(scene, cam);

    // vẽ vào ảnh trung gian thì three.js r158 không đổi màu sương sang sRGB, phải tự đổi
    fogC.copy(scene.fog.color);
    scene.fog.color.convertLinearToSRGB();
    const wet = on.road && on.refl && U.uWet.value > 0.03;
    if (wet !== wasWet) P.wait = 20; // nặng nhẹ vừa đổi, thử nét lại sớm
    wasWet = wet;
    if (wet) {
      reflect(gl, scene, cam, [sky.rain, jet.o, fog.o].filter(Boolean));
      U.uReflOn.value = 1;
    }
    size(gl);
    gl.setRenderTarget(A);
    gl.clear();
    gl.render(scene, cam);
    scene.fog.color.copy(fogC);
    U.uReflOn.value = 0; // ảnh soi chỉ đúng với máy quay chính, gương chiếu hậu không dùng

    const L = sky.sun;
    S.tD.value = A.depthTexture;
    S.uP.value.set(E[0], E[5], cam.near, cam.far);
    S.uOff.value.set(E[8], E[9]);
    S.uPx.value.set(1 / A.width, 1 / A.height);
    S.tS.value = L.shadow.map?.texture || null;
    S.uAO.value = on.ao;
    S.uVol.value = on.vol && S.tS.value ? 0.4 : 0;
    S.uOwn.value = o.inside ? 0.25 : 1;
    if (S.uAO.value + S.uVol.value) {
      S.uL.value.copy(sky.dir).transformDirection(cam.matrixWorldInverse);
      S.uSM.value.multiplyMatrices(L.shadow.matrix, cam.matrixWorld);
      S.uLC.value.copy(L.color).multiplyScalar(Math.min(1.25, L.intensity * 0.3));
      draw(gl, lowPass, LD);
      S.tL.value = LD.texture;
      draw(gl, aoPass, H1);
      S.tH.value = H1.texture;
      S.uDir.value.set(1, 0);
      draw(gl, blurPass, H2);
      S.tH.value = H2.texture;
      S.uDir.value.set(0, 1);
      draw(gl, blurPass, H1);
      S.tH.value = H1.texture;
    }
    S.tC.value = A.texture;
    S.uCar.value.copy(o.g.matrixWorld).invert().multiply(cam.matrixWorld);
    S.uBox.value.fromArray(Q.box);
    S.uBoxC.value.fromArray(Q.mid);
    draw(gl, mixPass, B);

    // nhòe chuyển động: điểm này ở khung trước nằm đâu. Chạy càng nhanh nhòe càng rõ, dưới 30 km/h gần như không thấy
    vpm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    S.uMB.value.copy(prev).multiply(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
    if (at0.distanceToSquared(cam.position) > 400) had = false; // vừa nhảy sang chỗ khác
    S.uShut.value = on.blur && had ? clamp(1 / 60 / Math.max(dt, 1e-3), 0, 1) * (0.35 + 0.55 * smooth((v - 9) / 18)) : 0;
    prev.copy(vpm);
    at0.copy(cam.position);
    had = true;
    S.uGrade.value = on.grade;
    grade(real.alt, real.rain);
    S.tC.value = B.texture;
    draw(gl, endPass, null);
  }
  const api = {
    on,
    look: 0, // 0 tự động, 1 đẹp nhất, 2 nhẹ
    fake: null,
    road,
    wall,
    leaf,
    river,
    rain,
    shine,
    still,
    ve,
    pace,
    U,
    S,
    LOOK,
    // số khung hình mỗi giây và cỡ ảnh đang vẽ; mức 'nhẹ' vẽ thẳng ra màn hình nên không có cỡ ảnh
    stat: () => ({ fps: Math.round(1000 / P.avg), res: RES, w: api.look === 2 ? 0 : A?.width || 0, h: A?.height || 0 }),
  };
  if (on.road || on.river) noises();
  if (on.soft) pcss();
  return api;
})();
