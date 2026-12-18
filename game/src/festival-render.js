// Festival render: one giant lantern-festival street fills the frame.
// Dusk rooftops, string lights, striped stalls, a layered crowd of
// coats — and light itself is the stealth state you can read at a
// glance: a warm glow means seen, a dark lantern means crowd.
const AWNINGS = ["#c2255c", "#1971c2", "#e8590c", "#2b8a3e", "#5f3dc4"];
const COATS = ["#3b4a5a", "#5a3b4a", "#44553b", "#54453b", "#3b3b5a", "#5a513b"];

function figure(ctx, x, y, h, coat, hat) {
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(x, y + 4, h * 0.34, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.26, y); ctx.lineTo(x - h * 0.15, y - h * 0.72);
  ctx.lineTo(x + h * 0.15, y - h * 0.72); ctx.lineTo(x + h * 0.26, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8c39a";
  ctx.beginPath(); ctx.arc(x, y - h * 0.82, h * 0.13, 0, 7); ctx.fill();
  ctx.fillStyle = hat;
  ctx.fillRect(x - h * 0.2, y - h * 0.97, h * 0.4, h * 0.07);
  ctx.fillRect(x - h * 0.12, y - h * 1.08, h * 0.24, h * 0.12);
}

export function drawStreet(ctx, state) {
  const { stalls, wardens, player, seenPct, street } = state;
  const sky = ctx.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, "#141b3d"); sky.addColorStop(0.55, "#3d2b52"); sky.addColorStop(1, "#6b3a4a");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "#f5eeda"; ctx.beginPath(); ctx.arc(918, 74, 30, 0, 7); ctx.fill();
  // rooftops + lit windows
  for (let i = 0; i < 9; i++) {
    const x = i * 122 - 20, h = 150 + ((i * 53 + street * 7) % 70);
    ctx.fillStyle = i % 2 ? "#1d2440" : "#232a4a";
    ctx.fillRect(x, 300 - h, 112, h + 60);
    ctx.fillStyle = "#121830";
    ctx.beginPath(); ctx.moveTo(x - 6, 300 - h); ctx.lineTo(x + 56, 262 - h); ctx.lineTo(x + 118, 300 - h); ctx.fill();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      if ((i * 7 + r * 3 + c + street) % 3) continue;
      ctx.fillStyle = "rgba(255,196,86,.85)";
      ctx.fillRect(x + 14 + c * 34, 316 - h + r * 36, 16, 22);
    }
  }
  // cobbled street with lantern reflections
  ctx.fillStyle = "#2a2f45"; ctx.fillRect(0, 360, 1024, 280);
  for (let i = 0; i < 130; i++) {
    const x = (i * 173 + street * 31) % 1024, y = 372 + (i * 67) % 250;
    ctx.fillStyle = i % 4 ? "rgba(255,255,255,.05)" : "rgba(255,180,80,.13)";
    ctx.beginPath(); ctx.ellipse(x, y, 26, 6, 0, 0, 7); ctx.fill();
  }
  // string lights: three catenary swags of paper lanterns
  for (let swag = 0; swag < 3; swag++) {
    const y0 = 118 + swag * 52;
    ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= 1024; x += 16) {
      const y = y0 + Math.sin(x / 1024 * Math.PI * 2 + swag) * 22 + Math.sin(x / 128) * 6;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const x = 36 + i * 74 + swag * 18;
      const y = y0 + Math.sin(x / 1024 * Math.PI * 2 + swag) * 22 + 16;
      const col = ["#ffcf5c", "#ff8fa3", "#7be0c3", "#ffb35c"][ (i + swag) % 4 ];
      const g = ctx.createRadialGradient(x, y, 2, x, y, 30);
      g.addColorStop(0, col); g.addColorStop(1, "rgba(255,180,80,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 11, 14, 0, 0, 7); ctx.fill();
    }
  }
  // stalls with striped awnings
  for (const s of stalls.filter((_, i) => i % 2 === 0)) {
    ctx.fillStyle = "#3a2c22"; ctx.fillRect(s.x - 46, s.y, 92, 58);
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = k % 2 ? "#f3e9d2" : AWNINGS[s.awning];
      ctx.beginPath();
      ctx.moveTo(s.x - 54 + k * 18, s.y + 6); ctx.lineTo(s.x - 44 + k * 18, s.y - 26);
      ctx.lineTo(s.x - 26 + k * 18, s.y - 26); ctx.lineTo(s.x - 36 + k * 18, s.y + 6);
      ctx.fill();
    }
    if (s.medal) { ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.arc(s.x, s.y + 28, 9, 0, 7); ctx.fill(); }
  }
  // crowd: layered coats, back rows smaller and darker
  for (let row = 0; row < 3; row++) {
    const y = 452 + row * 62, h = 74 + row * 22;
    for (let i = 0; i < 15; i++) {
      const x = 30 + i * 70 + ((i * 29 + row * 41 + street * 13) % 31);
      if (Math.abs(x - player.x) < 44 && row === 2) continue;
      figure(ctx, x, y + ((i * 17) % 13), h, COATS[(i + row * 2) % COATS.length], "#22283d");
    }
  }
  // warden cones, then wardens tall in festival red
  for (const w of wardens) {
    ctx.fillStyle = w.state === "PATROL" ? "rgba(255,120,40,.20)" : "rgba(255,45,25,.30)";
    ctx.beginPath(); ctx.moveTo(w.x, w.y - 64);
    ctx.arc(w.x, w.y - 64, w.coneRange, w.facing - w.coneHalfAngle, w.facing + w.coneHalfAngle);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,60,30,.8)"; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const w of wardens) {
    figure(ctx, w.x, w.y, 118, w.coat, "#7a1f2b");
    ctx.fillStyle = "#fff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(w.name, w.x, w.y - 128);
    if (w.state !== "PATROL") {
      ctx.fillStyle = "#e03131"; ctx.fillRect(w.x - 34, w.y - 158, 68, 24);
      ctx.fillStyle = "#fff"; ctx.fillText(w.state, w.x, w.y - 141);
    }
  }
  // the player: teal coat, lantern lit (glow) or dark (grey paper)
  if (player.lit) {
    const g = ctx.createRadialGradient(player.x + 34, player.y - 52, 4, player.x + 34, player.y - 52, 150);
    g.addColorStop(0, "rgba(255,214,110,.95)"); g.addColorStop(1, "rgba(255,180,80,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(player.x + 34, player.y - 52, 150, 0, 7); ctx.fill();
  }
  figure(ctx, player.x, player.y, 112, "#0e7c86", "#083f45");
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
  ctx.strokeRect(player.x - 30, player.y - 118, 60, 122);
  ctx.fillStyle = player.lit ? "#ffd43b" : "#8a8f98";
  ctx.beginPath(); ctx.ellipse(player.x + 34, player.y - 52, 14, 18, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#2b2b2b"; ctx.lineWidth = 2; ctx.stroke();
  // banner + footer: rule, counts, priced planner, glanceable state
  ctx.fillStyle = "rgba(10,14,32,.92)"; ctx.fillRect(0, 0, 1024, 88); ctx.fillRect(0, 594, 1024, 46);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd43b"; ctx.font = "bold 33px sans-serif";
  ctx.fillText("GUARDS SEE ONLY A LIT LANTERN. CARRY IT DARK.", 512, 38);
  ctx.fillStyle = "#e7f5ff"; ctx.font = "bold 20px sans-serif";
  ctx.fillText("352 STREETS · 1,408 WARDENS · 1,056 MEDALS · BANK $320 OR CARRY THE PEARL $660", 512, 70);
  ctx.textAlign = "left"; ctx.font = "bold 18px sans-serif";
  ctx.fillText("1 BANK $320 · 2 DECOY -$40 · 3 BELL -$45 · 4 CARRY $660 · L LIGHT/SNUFF", 16, 624);
  ctx.textAlign = "right"; ctx.fillStyle = player.lit ? "#ff8787" : "#8ce99a";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(`${player.lit ? "LIT" : "DARK"} · SEEN ${Math.round(seenPct)}%`, 1008, 626);
}
