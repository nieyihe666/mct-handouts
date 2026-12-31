/* ==========================================================================
   Modern Control Theory Interactive Labs (6 Hands-on Calculators & Plotters)
   ========================================================================== */
(function () {
  function fmt(x) {
    if (Math.abs(x) < 1e-9) return "0";
    return Number(x.toFixed(4)).toString();
  }

  function isDark() {
    return document.documentElement.classList.contains("dark");
  }

  function colors() {
    return isDark()
      ? { bg: "#1b1d24", grid: "#2f3340", axis: "#94a3b8", text: "#e2e8f0", c1: "#60a5fa", c2: "#f87171", c3: "#34d399", c4: "#fbbf24" }
      : { bg: "#ffffff", grid: "#e5e7eb", axis: "#475569", text: "#1e293b", c1: "#2563eb", c2: "#dc2626", c3: "#059669", c4: "#d97706" };
  }

  function setupCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || 620);
    const h = Math.max(220, rect.height || 280);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function plotSeries(canvas, ts, seriesList, yLabel) {
    const { ctx, w, h } = setupCanvas(canvas);
    const pal = colors();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    let yMin = Infinity, yMax = -Infinity;
    seriesList.forEach(s => s.ys.forEach(y => {
      if (Number.isFinite(y)) {
        const yc = Math.max(-50, Math.min(50, y));
        if (yc < yMin) yMin = yc;
        if (yc > yMax) yMax = yc;
      }
    }));
    if (!Number.isFinite(yMin) || yMin === yMax) { yMin = -1; yMax = 1; }
    const padY = (yMax - yMin) * 0.14 || 0.5;
    yMin -= padY; yMax += padY;

    const L = 48, R = 18, T = 26, B = 32;
    const pw = w - L - R, ph = h - T - B;
    const tMax = ts[ts.length - 1] || 1;
    const X = t => L + (t / tMax) * pw;
    const Y = y => T + (1 - (Math.max(-50, Math.min(50, y)) - yMin) / (yMax - yMin)) * ph;

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gy = T + (i / 4) * ph;
      ctx.beginPath(); ctx.moveTo(L, gy); ctx.lineTo(w - R, gy); ctx.stroke();
      const val = yMax - (i / 4) * (yMax - yMin);
      ctx.fillStyle = pal.axis; ctx.font = "11px monospace";
      ctx.fillText(fmt(val), 4, gy + 4);
    }
    for (let i = 0; i <= 5; i++) {
      const gx = L + (i / 5) * pw;
      ctx.beginPath(); ctx.moveTo(gx, T); ctx.lineTo(gx, h - B); ctx.stroke();
      ctx.fillStyle = pal.axis; ctx.font = "11px monospace";
      ctx.fillText(fmt((i / 5) * tMax) + "s", gx - 10, h - 10);
    }
    if (yMin < 0 && yMax > 0) {
      ctx.strokeStyle = pal.axis; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(w - R, Y(0)); ctx.stroke();
      ctx.setLineDash([]);
    }

    seriesList.forEach(s => {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ts.forEach((t, i) => {
        const px = X(t), py = Y(s.ys[i]);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });

    // Legend
    let lx = L + 6;
    ctx.font = "12px sans-serif";
    seriesList.forEach(s => {
      ctx.fillStyle = s.color;
      ctx.fillRect(lx, 8, 14, 4);
      ctx.fillStyle = pal.text;
      ctx.fillText(s.name, lx + 18, 14);
      lx += 18 + ctx.measureText(s.name).width + 14;
    });
    if (yLabel) {
      ctx.fillStyle = pal.axis; ctx.font = "11px sans-serif";
      ctx.fillText(yLabel, w - R - ctx.measureText(yLabel).width, 14);
    }
  }

  // ==================== LAB 1: Ch 1 Transfer Function <-> Canonical Forms ====================
  function initLab1() {
    const el = document.getElementById("mct-ss-lab");
    if (!el) return;
    el.innerHTML = `
      <div class="lab-grid">
        <label class="lab-field">a₂ (s² 系数)<input id="ss-a2" type="number" step="0.5" value="5"></label>
        <label class="lab-field">a₁ (s¹ 系数)<input id="ss-a1" type="number" step="0.5" value="7"></label>
        <label class="lab-field">a₀ (常数项)<input id="ss-a0" type="number" step="0.5" value="3"></label>
        <label class="lab-field">b₂ (ü 系数)<input id="ss-b2" type="number" step="0.5" value="1"></label>
        <label class="lab-field">b₁ (u̇ 系数)<input id="ss-b1" type="number" step="0.5" value="3"></label>
        <label class="lab-field">b₀ (u 系数)<input id="ss-b0" type="number" step="0.5" value="2"></label>
      </div>
      <div class="ctrl" style="margin:6px 0;">
        <button class="btn" type="button" id="ss-ex1">载入作业 1-5(1)</button>
        <button class="btn" type="button" id="ss-ex2">载入作业 1-5(2)</button>
        <button class="btn" type="button" id="ss-ex3">载入二阶有直通 m=n</button>
      </div>
      <div class="lab-out" id="ss-out"></div>
    `;
    const ids = ["ss-a2", "ss-a1", "ss-a0", "ss-b2", "ss-b1", "ss-b0"];
    const out = document.getElementById("ss-out");
    function update() {
      const [a2, a1, a0, b2, b1, b0] = ids.map(i => parseFloat(document.getElementById(i).value) || 0);
      out.textContent =
`传递函数：W(s) = (${fmt(b2)}s² + ${fmt(b1)}s + ${fmt(b0)}) / (s³ + ${fmt(a2)}s² + ${fmt(a1)}s + ${fmt(a0)})

【1. 第一能控标准形（直接分解，最常用）】
  A_c = [   0      1      0   ]     b_c = [ 0 ]
        [   0      0      1   ]           [ 0 ]
        [ ${fmt(-a0).padStart(4)}  ${fmt(-a1).padStart(4)}  ${fmt(-a2).padStart(4)} ]           [ 1 ]
  c_c = [ ${fmt(b0)},  ${fmt(b1)},  ${fmt(b2)} ],   d = 0

【2. 第一能观标准形（对偶转置，A_o = A_cᵀ, b_o = c_cᵀ, c_o = b_cᵀ）】
  A_o = [ 0   0  ${fmt(-a0).padStart(4)} ]     b_o = [ ${fmt(b0)} ]
        [ 1   0  ${fmt(-a1).padStart(4)} ]           [ ${fmt(b1)} ]
        [ 0   1  ${fmt(-a2).padStart(4)} ]           [ ${fmt(b2)} ]
  c_o = [ 0,  0,  1 ],   d = 0

【自检口诀】底行（或右列）系数永远是分母系数的相反数 [-a₀, -a₁, -a₂]；
有零点（m < n）时只需把分子系数 [b₀, b₁, b₂] 放进输出阵 c（或输入阵 b），d = 0！`;
    }
    ids.forEach(i => document.getElementById(i).addEventListener("input", update));
    document.getElementById("ss-ex1").addEventListener("click", () => { [5,7,3,0,1,2].forEach((v,k)=>document.getElementById(ids[k]).value=v); update(); });
    document.getElementById("ss-ex2").addEventListener("click", () => { [5,7,3,1,3,2].forEach((v,k)=>document.getElementById(ids[k]).value=v); update(); });
    document.getElementById("ss-ex3").addEventListener("click", () => { [4,3,0,1,6,8].forEach((v,k)=>document.getElementById(ids[k]).value=v); update(); });
    update();
  }

  // ==================== LAB 2: Ch 2 Matrix Exponential e^(At) & Response ====================
  function initLab2() {
    const el = document.getElementById("mct-eat-lab");
    if (!el) return;
    el.innerHTML = `
      <div class="lab-grid">
        <label class="lab-field">a₁₁<input id="e-a11" type="number" step="0.5" value="0"></label>
        <label class="lab-field">a₁₂<input id="e-a12" type="number" step="0.5" value="-1"></label>
        <label class="lab-field">a₂₁<input id="e-a21" type="number" step="0.5" value="4"></label>
        <label class="lab-field">a₂₂<input id="e-a22" type="number" step="0.5" value="0"></label>
        <label class="lab-field">初态 x₁(0)<input id="e-x1" type="number" step="0.5" value="1"></label>
        <label class="lab-field">初态 x₂(0)<input id="e-x2" type="number" step="0.5" value="0"></label>
      </div>
      <div class="ctrl" style="margin:6px 0;">
        <button class="btn" type="button" id="e-p1">作业 2-4(1) 纯虚根振荡</button>
        <button class="btn" type="button" id="e-p2">作业 2-4(2) 实根发散</button>
        <button class="btn" type="button" id="e-p3">稳定欠阻尼衰减</button>
        <button class="btn" type="button" id="e-p4">重根约当块 (-1,-1)</button>
      </div>
      <div class="lab-out" id="e-out"></div>
      <canvas class="lab-canvas" id="e-canvas"></canvas>
    `;
    const ids = ["e-a11","e-a12","e-a21","e-a22","e-x1","e-x2"];
    const out = document.getElementById("e-out");
    const cv = document.getElementById("e-canvas");
    function update() {
      const [a11,a12,a21,a22,x10,x20] = ids.map(i => parseFloat(document.getElementById(i).value) || 0);
      const tr = a11 + a22, det = a11*a22 - a12*a21;
      const disc = tr*tr - 4*det;
      let eigStr = "", stab = "";
      if (disc > 1e-8) {
        const l1 = (tr + Math.sqrt(disc))/2, l2 = (tr - Math.sqrt(disc))/2;
        eigStr = `λ₁ = ${fmt(l1)},  λ₂ = ${fmt(l2)}（相异实根）`;
        stab = (l1 < 0 && l2 < 0) ? "渐近稳定（全负实部）" : (l1 > 0 || l2 > 0) ? "不稳定（存在正实部根）" : "临界稳定";
      } else if (disc < -1e-8) {
        const re = tr/2, im = Math.sqrt(-disc)/2;
        eigStr = `λ₁,₂ = ${fmt(re)} ± j${fmt(im)}（共轭复根）`;
        stab = re < -1e-8 ? "渐近稳定（衰减振荡）" : Math.abs(re) <= 1e-8 ? "李雅普诺夫意义稳定（等幅周期振荡）" : "不稳定（发散振荡）";
      } else {
        const l = tr/2;
        eigStr = `λ₁ = λ₂ = ${fmt(l)}（二重特征根，需注意 t·e^(λt) 项！）`;
        stab = l < 0 ? "渐近稳定" : l > 0 ? "不稳定" : "零重根（含 t 项发散！）";
      }
      // RK4 integration of x' = A x
      const T = 6.0, N = 240, dt = T/N;
      const ts = [], y1 = [], y2 = [];
      let x1 = x10, x2 = x20;
      for (let k = 0; k <= N; k++) {
        ts.push(k*dt); y1.push(x1); y2.push(x2);
        const f1 = (u,v) => a11*u + a12*v;
        const f2 = (u,v) => a21*u + a22*v;
        const k1x = f1(x1,x2), k1y = f2(x1,x2);
        const k2x = f1(x1+dt*k1x/2, x2+dt*k1y/2), k2y = f2(x1+dt*k1x/2, x2+dt*k1y/2);
        const k3x = f1(x1+dt*k2x/2, x2+dt*k2y/2), k3y = f2(x1+dt*k2x/2, x2+dt*k2y/2);
        const k4x = f1(x1+dt*k3x, x2+dt*k3y), k4y = f2(x1+dt*k3x, x2+dt*k3y);
        x1 += dt*(k1x+2*k2x+2*k3x+k4x)/6;
        x2 += dt*(k1y+2*k2y+2*k3y+k4y)/6;
      }
      out.textContent =
`特征多项式：det(λI - A) = λ² ${tr>=0?'-':'+'} ${fmt(Math.abs(tr))}λ ${det>=0?'+':'-'} ${fmt(Math.abs(det))} = 0
特征值：${eigStr}
零输入自由响应稳定性：${stab}
t = 1s 时状态：x(1) = e^(A·1) x(0) ≈ [ ${fmt(y1[40])},  ${fmt(y2[40])} ]ᵀ`;
      const pal = colors();
      plotSeries(cv, ts, [{ name: "x₁(t)", ys: y1, color: pal.c1 }, { name: "x₂(t)", ys: y2, color: pal.c2 }], "零输入响应 x(t)=e^(At)x(0)");
    }
    ids.forEach(i => document.getElementById(i).addEventListener("input", update));
    document.getElementById("e-p1").addEventListener("click", () => { [0,-1,4,0,1,0].forEach((v,k)=>document.getElementById(ids[k]).value=v); update(); });
    document.getElementById("e-p2").addEventListener("click", () => { [1,1,4,1,1,0].forEach((v,k)=>document.getElementById(ids[k]).value=v); update(); });
    document.getElementById("e-p3").addEventListener("click", () => { [-0.6,2,-2,-0.6,2,0].forEach((v,k)=>document.getElementById(ids[k]).value=v); update(); });
    document.getElementById("e-p4").addEventListener("click", () => { [-1,1,0,-1,0,2].forEach((v,k)=>document.getElementById(ids[k]).value=v); update(); });
    window.addEventListener("themechange", update);
    update();
  }

  // ==================== LAB 3: Ch 3 Controllability & Observability Rank Tester ====================
  function det2(m) { return m[0][0]*m[1][1] - m[0][1]*m[1][0]; }
  function det3(m) {
    return m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])
         - m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])
         + m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  }
  function rank3(M) {
    if (Math.abs(det3(M)) > 1e-7) return 3;
    for (let r1=0;r1<3;r1++) for (let r2=r1+1;r2<3;r2++)
      for (let c1=0;c1<3;c1++) for (let c2=c1+1;c2<3;c2++)
        if (Math.abs(M[r1][c1]*M[r2][c2] - M[r1][c2]*M[r2][c1]) > 1e-7) return 2;
    for (let r=0;r<3;r++) for (let c=0;c<3;c++) if (Math.abs(M[r][c]) > 1e-7) return 1;
    return 0;
  }
  function initLab3() {
    const el = document.getElementById("mct-co-lab");
    if (!el) return;
    el.innerHTML = `
      <div class="ctrl" style="margin:4px 0 8px;">
        <button class="btn" type="button" id="co-p1">作业 3-13(1) 结构分解例</button>
        <button class="btn" type="button" id="co-p2">作业 5-1 完全能控例</button>
        <button class="btn" type="button" id="co-p3">作业 5-5(1) 不能控可镇定</button>
        <button class="btn" type="button" id="co-p4">对角阵缺项（能控不能观）</button>
      </div>
      <div class="lab-grid">
        <label class="lab-field">A 第1行 (逗号隔开)<input id="co-r1" value="1, 0, 0"></label>
        <label class="lab-field">A 第2行<input id="co-r2" value="2, 2, 3"></label>
        <label class="lab-field">A 第3行<input id="co-r3" value="-2, 0, 1"></label>
        <label class="lab-field">输入列 bᵀ<input id="co-b" value="1, 2, 2"></label>
        <label class="lab-field">输出行 c<input id="co-c" value="1, 1, 2"></label>
      </div>
      <div class="lab-out" id="co-out"></div>
    `;
    const parse3 = id => document.getElementById(id).value.split(",").map(s => parseFloat(s.trim()) || 0).slice(0,3);
    const out = document.getElementById("co-out");
    function mv(A, v) { return [0,1,2].map(i => A[i][0]*v[0]+A[i][1]*v[1]+A[i][2]*v[2]); }
    function vm(v, A) { return [0,1,2].map(j => v[0]*A[0][j]+v[1]*A[1][j]+v[2]*A[2][j]); }
    function update() {
      const A = [parse3("co-r1"), parse3("co-r2"), parse3("co-r3")];
      const b = parse3("co-b"), c = parse3("co-c");
      const Ab = mv(A, b), A2b = mv(A, Ab);
      const Qc = [[b[0],Ab[0],A2b[0]], [b[1],Ab[1],A2b[1]], [b[2],Ab[2],A2b[2]]];
      const cA = vm(c, A), cA2 = vm(cA, A);
      const Qo = [c, cA, cA2];
      const rc = rank3(Qc), ro = rank3(Qo);
      out.textContent =
`能控性矩阵 Q_c = [ b,  Ab,  A²b ] :
  [ ${fmt(Qc[0][0]).padStart(5)}, ${fmt(Qc[0][1]).padStart(5)}, ${fmt(Qc[0][2]).padStart(5)} ]
  [ ${fmt(Qc[1][0]).padStart(5)}, ${fmt(Qc[1][1]).padStart(5)}, ${fmt(Qc[1][2]).padStart(5)} ]   det(Q_c) = ${fmt(det3(Qc))},  rank(Q_c) = ${rc} / 3
  [ ${fmt(Qc[2][0]).padStart(5)}, ${fmt(Qc[2][1]).padStart(5)}, ${fmt(Qc[2][2]).padStart(5)} ]   => ${rc===3 ? "✅ 状态完全能控（可任意极点配置！）" : `⚠️ 不完全能控（能控子空间维数 n_c = ${rc}，需做结构分解）`}

能观性矩阵 Q_o = [ c;  cA;  cA² ] :
  [ ${fmt(Qo[0][0]).padStart(5)}, ${fmt(Qo[0][1]).padStart(5)}, ${fmt(Qo[0][2]).padStart(5)} ]
  [ ${fmt(Qo[1][0]).padStart(5)}, ${fmt(Qo[1][1]).padStart(5)}, ${fmt(Qo[1][2]).padStart(5)} ]   det(Q_o) = ${fmt(det3(Qo))},  rank(Q_o) = ${ro} / 3
  [ ${fmt(Qo[2][0]).padStart(5)}, ${fmt(Qo[2][1]).padStart(5)}, ${fmt(Qo[2][2]).padStart(5)} ]   => ${ro===3 ? "✅ 状态完全能观（可设计全维/降维观测器！）" : `⚠️ 不完全能观（能观子空间维数 n_o = ${ro}）`}

对偶结论：对偶系统 (Aᵀ, cᵀ, bᵀ) 的能控秩 = ${ro}，能观秩 = ${rc}。`;
    }
    ["co-r1","co-r2","co-r3","co-b","co-c"].forEach(i => document.getElementById(i).addEventListener("input", update));
    const set = (r1,r2,r3,b,c) => {
      document.getElementById("co-r1").value=r1; document.getElementById("co-r2").value=r2; document.getElementById("co-r3").value=r3;
      document.getElementById("co-b").value=b; document.getElementById("co-c").value=c; update();
    };
    document.getElementById("co-p1").addEventListener("click", () => set("1,0,0","2,2,3","-2,0,1","1,2,2","1,1,2"));
    document.getElementById("co-p2").addEventListener("click", () => set("1,-1,1","0,1,1","1,0,1","0,0,1","1,0,0"));
    document.getElementById("co-p3").addEventListener("click", () => set("-1,-2,-2","0,-1,1","1,0,-1","2,0,1","1,0,0"));
    document.getElementById("co-p4").addEventListener("click", () => set("-1,0,0","0,-2,0","0,0,-3","1,1,1","1,0,1"));
    update();
  }

  // ==================== LAB 4: Ch 4 Sylvester Criterion & 2D Lyapunov Phase Portrait ====================
  function initLab4() {
    const el = document.getElementById("mct-lyap-lab");
    if (!el) return;
    el.innerHTML = `
      <div class="lab-grid">
        <label class="lab-field">选择典型动力学系统
          <select id="ly-sys">
            <option value="asym">渐近稳定焦点：ẋ₁=x₂, ẋ₂=-2x₁-1.2x₂</option>
            <option value="center">李氏稳定中心（谐振子）：ẋ₁=x₂, ẋ₂=-x₁</option>
            <option value="saddle">不稳定鞍点：ẋ₁=x₁, ẋ₂=-x₂</option>
            <option value="pend">非线性阻尼单摆（教材4-5）：ẋ₁=x₂, ẋ₂=-sin(x₁)-0.7x₂</option>
          </select>
        </label>
        <label class="lab-field">二次型 P₁₁<input id="ly-p11" type="number" step="0.5" value="2"></label>
        <label class="lab-field">二次型 P₁₂=P₂₁<input id="ly-p12" type="number" step="0.5" value="1"></label>
        <label class="lab-field">二次型 P₂₂<input id="ly-p22" type="number" step="0.5" value="3"></label>
      </div>
      <div class="lab-out" id="ly-out"></div>
      <canvas class="lab-canvas" id="ly-canvas"></canvas>
    `;
    const out = document.getElementById("ly-out");
    const cv = document.getElementById("ly-canvas");
    function update() {
      const p11 = parseFloat(document.getElementById("ly-p11").value)||0;
      const p12 = parseFloat(document.getElementById("ly-p12").value)||0;
      const p22 = parseFloat(document.getElementById("ly-p22").value)||0;
      const d1 = p11, d2 = p11*p22 - p12*p12;
      let def = "不定（Indefinite）";
      if (d1 > 0 && d2 > 0) def = "✅ 严格正定（Δ₁ > 0 且 Δ₂ > 0，可作合法李氏能量函数！）";
      else if (d1 < 0 && d2 > 0) def = "严格负定（Δ₁ < 0 且 Δ₂ > 0，适合判 V̇ < 0）";
      else if (d1 >= 0 && p22 >= 0 && d2 === 0) def = "半正定";
      else if (d1 <= 0 && p22 <= 0 && d2 === 0) def = "半负定";
      out.textContent =
`Sylvester 顺序主子式检验（P = [[${fmt(p11)}, ${fmt(p12)}], [${fmt(p12)}, ${fmt(p22)}]]）：
  Δ₁ = ${fmt(d1)},   Δ₂ = det(P) = ${fmt(d2)}   =>   ${def}
提示：相平面中灰色虚圆为“能量等高线”，彩色曲线为从多组初态出发的状态轨线（穿越等高线向原点收缩 = V̇ < 0 渐近稳定）。`;

      const { ctx, w, h } = setupCanvas(cv);
      const pal = colors();
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h);
      const cx = w/2, cy = h/2, sc = Math.min(w, h) / 7;
      // Axes
      ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();
      // Energy contours V = x1^2 + x2^2
      ctx.strokeStyle = pal.axis; ctx.setLineDash([3,3]); ctx.globalAlpha = 0.45;
      [0.8, 1.6, 2.4].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r*sc, 0, Math.PI*2); ctx.stroke(); });
      ctx.setLineDash([]); ctx.globalAlpha = 1;

      const mode = document.getElementById("ly-sys").value;
      const deriv = (x, y) => {
        if (mode === "asym") return [y, -2*x - 1.2*y];
        if (mode === "center") return [y, -x];
        if (mode === "saddle") return [x, -y];
        return [y, -Math.sin(x) - 0.7*y];
      };
      const starts = [[2.2, 0.5], [-2.2, -0.5], [0.6, 2.0], [-0.6, -2.0], [1.5, -1.6], [-1.5, 1.6]];
      const cols = [pal.c1, pal.c2, pal.c3, pal.c4, pal.c1, pal.c3];
      starts.forEach(([sx, sy], idx) => {
        ctx.strokeStyle = cols[idx]; ctx.lineWidth = 2; ctx.beginPath();
        let x = sx, y = sy;
        const dt = 0.03;
        for (let k = 0; k < 260; k++) {
          const px = cx + x*sc, py = cy - y*sc;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          const [dx, dy] = deriv(x, y);
          x += dx*dt; y += dy*dt;
          if (Math.abs(x) > 5 || Math.abs(y) > 5) break;
        }
        ctx.stroke();
        ctx.fillStyle = cols[idx];
        ctx.beginPath(); ctx.arc(cx+sx*sc, cy-sy*sc, 3.5, 0, Math.PI*2); ctx.fill();
      });
      ctx.fillStyle = pal.text; ctx.font = "12px sans-serif";
      ctx.fillText("x₁", w - 22, cy - 6); ctx.fillText("x₂", cx + 6, 16);
    }
    ["ly-sys","ly-p11","ly-p12","ly-p22"].forEach(i => document.getElementById(i).addEventListener("input", update));
    window.addEventListener("themechange", update);
    update();
  }

  // ==================== LAB 5: Ch 5 Pole Placement (Ackermann) & Observer ====================
  function initLab5() {
    const el = document.getElementById("mct-pole-lab");
    if (!el) return;
    el.innerHTML = `
      <div class="lab-grid">
        <label class="lab-field">期望极点 λ₁*<input id="pp-l1" type="number" step="0.5" value="-2"></label>
        <label class="lab-field">期望极点 λ₂*<input id="pp-l2" type="number" step="0.5" value="-3"></label>
        <label class="lab-field">观测器极点 μ₁*<input id="pp-m1" type="number" step="0.5" value="-6"></label>
        <label class="lab-field">观测器极点 μ₂*<input id="pp-m2" type="number" step="0.5" value="-6"></label>
      </div>
      <div class="lab-out" id="pp-out"></div>
      <canvas class="lab-canvas" id="pp-canvas"></canvas>
    `;
    // Plant: double integrator unstable/critically stable A=[[0,1],[0,0]], b=[0,1]^T, c=[1,0]
    const out = document.getElementById("pp-out");
    const cv = document.getElementById("pp-canvas");
    function update() {
      const l1 = parseFloat(document.getElementById("pp-l1").value) || -2;
      const l2 = parseFloat(document.getElementById("pp-l2").value) || -3;
      const m1 = parseFloat(document.getElementById("pp-m1").value) || -6;
      const m2 = parseFloat(document.getElementById("pp-m2").value) || -6;
      // Desired char poly: s^2 + a1* s + a0* = (s-l1)(s-l2)
      const a1s = -(l1+l2), a0s = l1*l2;
      // Plant A=[[0,1],[0,0]], u = K x + v => A+bK = [[0,1],[k1,k2]] => s^2 - k2 s - k1
      const k1 = -a0s, k2 = -a1s;
      // Observer A - G c = [[-g1,1],[-g2,0]] => s^2 + g1 s + g2 = (s-m1)(s-m2)
      const g1 = -(m1+m2), g2 = m1*m2;
      out.textContent =
`演示被控对象（双积分系统，开环极点 0, 0 不稳定）：A = [[0, 1], [0, 0]],  b = [0, 1]ᵀ,  c = [1, 0]
期望闭环特征多项式：f*(s) = (s - (${fmt(l1)}))(s - (${fmt(l2)})) = s² + ${fmt(a1s)}s + ${fmt(a0s)}
状态反馈 u = Kx + v（注意教材符号 A + bK）：  K = [ k₁, k₂ ] = [ ${fmt(k1)},  ${fmt(k2)} ]
全维观测器 A - Gc 期望多项式：s² + ${fmt(g1)}s + ${fmt(g2)}   =>   观测器增益 G = [ ${fmt(g1)},  ${fmt(g2)} ]ᵀ
（若按 u = -Kx 惯例，只需取相反数 [ ${fmt(-k1)}, ${fmt(-k2)} ]；观测器极点通常选在闭环极点左侧 2–5 倍处使误差更快归零！）`;

      // Simulate closed-loop state x1(t) vs observer estimate x1_hat(t) from x(0)=[1,0], x_hat(0)=[0,0]
      const T = 5.0, N = 250, dt = T/N;
      const ts = [], xs = [], xhs = [], us = [];
      let x1 = 1, x2 = 0, xh1 = 0, xh2 = 0;
      for (let i = 0; i <= N; i++) {
        ts.push(i*dt); xs.push(x1); xhs.push(xh1);
        const u = k1*xh1 + k2*xh2; // using observer estimate!
        us.push(u/5);
        const dx1 = x2, dx2 = u;
        const e1 = x1 - xh1;
        const dxh1 = xh2 + g1*e1, dxh2 = u + g2*e1;
        x1 += dx1*dt; x2 += dx2*dt; xh1 += dxh1*dt; xh2 += dxh2*dt;
      }
      const pal = colors();
      plotSeries(cv, ts, [
        { name: "真实状态 x₁(t)", ys: xs, color: pal.c1 },
        { name: "观测器估值 x̂₁(t)", ys: xhs, color: pal.c2 },
        { name: "控制量 u(t)/5", ys: us, color: pal.c3 }
      ], "带观测器状态反馈闭环仿真（分离特性）");
    }
    ["pp-l1","pp-l2","pp-m1","pp-m2"].forEach(i => document.getElementById(i).addEventListener("input", update));
    window.addEventListener("themechange", update);
    update();
  }

  // ==================== LAB 6: Ch 6 Double Integrator Minimum-Energy Optimal Control ====================
  function initLab6() {
    const el = document.getElementById("mct-opt-lab");
    if (!el) return;
    el.innerHTML = `
      <div class="lab-grid">
        <label class="lab-field">初始位置 x₁(0)<input id="op-x1" type="number" step="0.5" value="1"></label>
        <label class="lab-field">初始速度 x₂(0)<input id="op-x2" type="number" step="0.5" value="1"></label>
        <label class="lab-field">终端时刻 t_f (s)<input id="op-tf" type="number" step="0.5" min="0.5" value="2"></label>
      </div>
      <div class="lab-out" id="op-out"></div>
      <canvas class="lab-canvas" id="op-canvas"></canvas>
    `;
    const out = document.getElementById("op-out");
    const cv = document.getElementById("op-canvas");
    function update() {
      const x10 = parseFloat(document.getElementById("op-x1").value) || 0;
      const x20 = parseFloat(document.getElementById("op-x2").value) || 0;
      const tf = Math.max(0.5, parseFloat(document.getElementById("op-tf").value) || 2);
      // System: x1'=x2, x2'=u; x(tf)=[0,0]; J = 0.5 int_0^tf u^2 dt
      // H = 0.5 u^2 + l1 x2 + l2 u => u* = -l2, l1'=0 => l1=c1, l2'=-c1 => l2 = -c1 t + c2 => u*(t) = c1 t - c2
      // x2(t) = x20 + 0.5 c1 t^2 - c2 t; x1(t) = x10 + x20 t + (1/6) c1 t^3 - 0.5 c2 t^2
      // Boundary x2(tf)=0, x1(tf)=0:
      // 0.5 tf^2 c1 - tf c2 = -x20
      // (1/6) tf^3 c1 - 0.5 tf^2 c2 = -(x10 + x20 tf)
      const A11 = 0.5*tf*tf, A12 = -tf, B1 = -x20;
      const A21 = (1/6)*tf*tf*tf, A22 = -0.5*tf*tf, B2 = -(x10 + x20*tf);
      const D = A11*A22 - A12*A21;
      const c1 = (B1*A22 - A12*B2)/D, c2 = (A11*B2 - B1*A21)/D;
      const J = 0.5 * ((c1*c1/3)*tf*tf*tf - c1*c2*tf*tf + c2*c2*tf);
      out.textContent =
`作业 6-8 / 6-9 同款双积分变分法解析解（目标：x(t_f)=[0,0]ᵀ，极小化 J = ½∫u²dt）：
  哈密顿函数 H = ½u² + λ₁x₂ + λ₂u   =>   u*(t) = -λ₂(t) = c₁t - c₂
  由边界条件解得：c₁ = ${fmt(c1)},   c₂ = ${fmt(c2)}
  最优控制律：u*(t) = ${fmt(c1)}·t ${c2>=0?'-':'+'} ${fmt(Math.abs(c2))}（线性变化！）
  最小能量指标：J* = ${fmt(J)}（提示：t_f = 2, x₁(0)=x₂(0)=1 时即为作业 6-8 原题：u*(t) = 3t - 3.5，J* = 3.25！）`;

      const N = 200, dt = tf/N;
      const ts = [], x1s = [], x2s = [], us = [];
      for (let i = 0; i <= N; i++) {
        const t = i*dt;
        ts.push(t);
        us.push(c1*t - c2);
        x2s.push(x20 + 0.5*c1*t*t - c2*t);
        x1s.push(x10 + x20*t + (1/6)*c1*t*t*t - 0.5*c2*t*t);
      }
      const pal = colors();
      plotSeries(cv, ts, [
        { name: "最优位置 x₁*(t)", ys: x1s, color: pal.c1 },
        { name: "最优速度 x₂*(t)", ys: x2s, color: pal.c3 },
        { name: "最优控制 u*(t)", ys: us, color: pal.c2 }
      ], "连续系统变分法最优轨线");
    }
    ["op-x1","op-x2","op-tf"].forEach(i => document.getElementById(i).addEventListener("input", update));
    window.addEventListener("themechange", update);
    update();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLab1(); initLab2(); initLab3(); initLab4(); initLab5(); initLab6();
  });
})();
