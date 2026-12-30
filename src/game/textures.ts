/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { CharacterId } from './types';

/**
 * Mapa oficial das 9 imagens de referência fornecidas pelo usuário.
 * Cada imagem está estritamente vinculada ao seu respectivo personagem.
 */
export const CHARACTER_REFERENCE_IMAGES: Record<CharacterId, string> = {
  [CharacterId.OIIAIOIIIAI]: '/assets/aistudio/Captura_de_tela_2026-12-22_222948_1fcfe470.png',
  [CharacterId.SMURF_CAT]: '/assets/aistudio/Captura_de_tela_2026-12-22_223116_17a9c453.png',
  [CharacterId.MEOWL]: '/assets/aistudio/Captura_de_tela_2026-12-22_223258_8f09c201.png',
  [CharacterId.SKIBIDI_TOILET]: '/assets/aistudio/Captura_de_tela_2026-12-22_223408_5187756c.png',
  [CharacterId.GEGAGEDIGEDAGEDAGO]: '/assets/aistudio/Captura_de_tela_2026-12-22_223452_210f531e.png',
  [CharacterId.LIXEIRA_FREDDY]: '/assets/aistudio/Captura_de_tela_2026-12-22_223534_f2baf802.png',
  [CharacterId.GRIMACE]: '/assets/aistudio/Captura_de_tela_2026-12-22_224055_0aca5e49.png',
  [CharacterId.STRAWBERRY_ELEPHANT]: '/assets/aistudio/Captura_de_tela_2026-12-22_231035_9334596a.png',
  [CharacterId.MATEO_O_ALGO]: '/assets/aistudio/Captura_de_tela_2026-12-22_225354_47b65f60.png',
};

export interface GameTextureSet {
  // Cenário (Loja de Doces Assombrada)
  checkerFloor: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  tileFloor: THREE.CanvasTexture;
  concreteFloor: THREE.CanvasTexture;
  pastelWall: THREE.CanvasTexture;
  officeWoodWall: THREE.CanvasTexture;
  tileWall: THREE.CanvasTexture;
  velvetWall: THREE.CanvasTexture;
  forestWall: THREE.CanvasTexture;
  concreteWall: THREE.CanvasTexture;
  voidFloor: THREE.CanvasTexture;
  bedQuilt: THREE.CanvasTexture;
  windowNight: THREE.CanvasTexture;
  doorWood: THREE.CanvasTexture;
  cardboard: THREE.CanvasTexture;
  rugWoven: THREE.CanvasTexture;
  ceilingTile: THREE.CanvasTexture;
  // Placas, pôsteres e letreiros
  signShopNeon: THREE.CanvasTexture;
  signKitchen: THREE.CanvasTexture;
  signBathroom: THREE.CanvasTexture;
  signMeowl: THREE.CanvasTexture;
  signStorage: THREE.CanvasTexture;
  signMateo: THREE.CanvasTexture;
  posterCandy: THREE.CanvasTexture;
  posterNuggets: THREE.CanvasTexture;
  posterShake: THREE.CanvasTexture;
  posterRules: THREE.CanvasTexture;
  screenSecurity: THREE.CanvasTexture;

  // Materiais PBR procedurais + bump maps dos 9 personagens
  nuggetCrust: THREE.CanvasTexture;
  nuggetBump: THREE.CanvasTexture;
  nuggetFaceWrap: THREE.CanvasTexture;
  tabbyFur: THREE.CanvasTexture;
  tabbyFurBump: THREE.CanvasTexture;
  blueFur: THREE.CanvasTexture;
  whiteFluff: THREE.CanvasTexture;
  mushroomCap: THREE.CanvasTexture;
  mushroomGills: THREE.CanvasTexture;
  owlFeathers: THREE.CanvasTexture;
  owlBelly: THREE.CanvasTexture;
  porcelainDirty: THREE.CanvasTexture;
  strawberrySkin: THREE.CanvasTexture;
  strawberryBump: THREE.CanvasTexture;
  purplePlush: THREE.CanvasTexture;
  purplePlushBump: THREE.CanvasTexture;
  nasaLogo: THREE.CanvasTexture;
  usFlagPatch: THREE.CanvasTexture;
  freddyPawPad: THREE.CanvasTexture;
  cargoFabric: THREE.CanvasTexture;
  poloFabric: THREE.CanvasTexture;
  mateoSkin: THREE.CanvasTexture;
  mateoHeadWrap: THREE.CanvasTexture;
  skibidiHeadWrap: THREE.CanvasTexture;
  // Entidade extra: A Aparição + partículas de poeira
  apparitionFace: THREE.CanvasTexture;
  apparitionBody: THREE.CanvasTexture;
  dustParticle: THREE.CanvasTexture;

  dispose: () => void;
}

function makeCanvas(w = 256, h = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finishTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function addGrimeAndCracks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rand: () => number,
  spots = 260,
  cracks = 4
): void {
  for (let i = 0; i < spots; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * 5;
    ctx.fillStyle = rand() > 0.45 ? `rgba(12,8,10,${0.05 + rand() * 0.08})` : `rgba(255,245,235,${0.02 + rand() * 0.04})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rachaduras sutis
  ctx.strokeStyle = 'rgba(15,10,12,0.38)';
  ctx.lineWidth = 1.2;
  for (let c = 0; c < cracks; c++) {
    let cx = rand() * w;
    let cy = rand() * h;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const steps = 4 + Math.floor(rand() * 5);
    for (let s = 0; s < steps; s++) {
      cx += (rand() - 0.5) * 32;
      cy += (rand() - 0.5) * 32;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }
}

/**
 * Cria textura de sinal/placa retro luminosa de doceria assombrada.
 */
function makeSignTexture(
  title: string,
  subtitle: string,
  bg: string,
  border: string,
  textColor: string,
  aniso: number,
  w = 512,
  h = 160
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Moldura dupla neon/vintage
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Listra doce decorativa nos cantos
  ctx.fillStyle = border;
  ctx.fillRect(24, h / 2 - 4, 28, 8);
  ctx.fillRect(w - 52, h / 2 - 4, 28, 8);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.shadowColor = border;
  ctx.shadowBlur = 16;
  const maxTextW = Math.max(80, w - 64);
  const titleSize = w < 380 ? (subtitle ? 38 : 34) : (subtitle ? 52 : 46);
  ctx.font = `bold ${titleSize}px Oswald, Impact, sans-serif`;
  ctx.fillText(title, w / 2, subtitle ? h * 0.42 : h * 0.52, maxTextW);

  if (subtitle) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    const subSize = w < 380 ? 16 : 20;
    ctx.font = `bold ${subSize}px monospace`;
    ctx.fillText(subtitle, w / 2, h * 0.74, maxTextW);
  }
  return finishTexture(c, aniso);
}

/**
 * Gera uma textura de rosto UV mapeada para a esfera da cabeça de um humanoide
 * (Mateo O. Algo ou Skibidi Toilet), mantendo sombreamento 3D real!
 */
function createHumanoidHeadTexture(
  skinHex: string,
  src: string,
  crop: { sx: number; sy: number; sw: number; sh: number },
  aniso: number,
  drawFallbackFeatures: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  // Em Three.js SphereGeometry: u=0.5 é +Z (frente quando rotacionada -PI/2 em Y).
  // Ou u=0.25 -> orientamos a esfera para frente e pintamos o rosto exatamente em u=0.5!
  const w = 512;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, w, h);

  // Sombreamento suave de pele natural
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, 'rgba(0,0,0,0.08)');
  shade.addColorStop(0.5, 'rgba(255,240,225,0.06)');
  shade.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  drawFallbackFeatures(ctx, w, h);

  const tex = finishTexture(c, aniso);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    // Re-pinta base e mescla suavemente a foto de referência diretamente no mapa UV frontal da esfera
    const sx = img.width * crop.sx;
    const sy = img.height * crop.sy;
    const sw = img.width * crop.sw;
    const sh = img.height * crop.sh;

    const patchC = document.createElement('canvas');
    patchC.width = 210;
    patchC.height = 190;
    const pctx = patchC.getContext('2d')!;
    pctx.drawImage(img, sx, sy, sw, sh, 0, 0, patchC.width, patchC.height);

    // Máscara radial suave nas bordas para integração orgânica na pele 3D (ZERO recorte quadrado!)
    pctx.globalCompositeOperation = 'destination-in';
    const mask = pctx.createRadialGradient(
      patchC.width / 2,
      patchC.height / 2,
      patchC.width * 0.24,
      patchC.width / 2,
      patchC.height / 2,
      patchC.width * 0.49
    );
    mask.addColorStop(0, 'rgba(255,255,255,1)');
    mask.addColorStop(0.68, 'rgba(255,255,255,0.92)');
    mask.addColorStop(1, 'rgba(255,255,255,0)');
    pctx.fillStyle = mask;
    pctx.fillRect(0, 0, patchC.width, patchC.height);
    pctx.globalCompositeOperation = 'source-over';

    // Desenha no centro (u = 0.5, v = 0.5)
    ctx.drawImage(patchC, (w - patchC.width) / 2, (h - patchC.height) / 2 + 8);
    tex.needsUpdate = true;
  };
  img.src = src;

  return tex;
}

export function createGameTextures(maxAnisotropy: number): GameTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));
  const rand = seededRandom(20261225);

  // === 1. PISOS E PAREDES DA DOCERIA ASSOMBRADA ===
  // Xadrez vintage gasto e rachado (Salão Principal)
  const [chkC, chk] = makeCanvas(512, 512);
  chk.fillStyle = '#cfc3ba';
  chk.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      if ((x + y) % 2 === 0) {
        chk.fillStyle = (x + y) % 4 === 0 ? '#2b202b' : '#352634';
        chk.fillRect(x * 128, y * 128, 128, 128);
      } else {
        chk.fillStyle = '#d3c5bb';
        chk.fillRect(x * 128, y * 128, 128, 128);
      }
      chk.strokeStyle = 'rgba(0,0,0,0.35)';
      chk.lineWidth = 3;
      chk.strokeRect(x * 128 + 1, y * 128 + 1, 126, 126);
    }
  }
  addGrimeAndCracks(chk, 512, 512, rand, 650, 8);
  const checkerFloor = finishTexture(chkC, aniso, 3, 2);

  // Tábuas de madeira envelhecida (Escritório e Meowl)
  const [woodC, wood] = makeCanvas(512, 512);
  for (let i = 0; i < 8; i++) {
    const y = i * 64;
    wood.fillStyle = i % 2 === 0 ? '#4d3527' : '#402c20';
    wood.fillRect(0, y, 512, 62);
    wood.fillStyle = '#1b110c';
    wood.fillRect(0, y + 62, 512, 2);
    for (let g = 0; g < 22; g++) {
      wood.fillStyle = `rgba(18,8,4,${0.08 + rand() * 0.14})`;
      wood.fillRect(0, y + rand() * 60, 512, 2);
    }
    // Junções de tábuas e pregos
    const seam = Math.floor(rand() * 380) + 60;
    wood.fillStyle = '#1d120c';
    wood.fillRect(seam, y, 3, 64);
    wood.fillStyle = '#25211f';
    wood.beginPath();
    wood.arc(seam - 10, y + 14, 2.5, 0, Math.PI * 2);
    wood.arc(seam - 10, y + 50, 2.5, 0, Math.PI * 2);
    wood.fill();
  }
  addGrimeAndCracks(wood, 512, 512, rand, 320, 4);
  const woodFloor = finishTexture(woodC, aniso, 2, 2);

  // Azulejo sujo (Cozinha e Banheiro)
  const [tileC, tile] = makeCanvas(256, 256);
  tile.fillStyle = '#47525a';
  tile.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      tile.fillStyle = (x + y) % 2 === 0 ? '#798894' : '#65737f';
      tile.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
      tile.fillStyle = 'rgba(255,255,255,0.06)';
      tile.fillRect(x * 64 + 3, y * 64 + 3, 58, 12);
    }
  }
  addGrimeAndCracks(tile, 256, 256, rand, 300, 5);
  const tileFloor = finishTexture(tileC, aniso, 4, 4);

  // Concreto industrial manchado (Depósito e Corredor)
  const [concC, conc] = makeCanvas(256, 256);
  conc.fillStyle = '#383b41';
  conc.fillRect(0, 0, 256, 256);
  addGrimeAndCracks(conc, 256, 256, rand, 780, 9);
  const concreteFloor = finishTexture(concC, aniso, 3, 3);

  // Papel de parede listrado vintage de doceria com lambril (Salão e Corredor)
  const [pwC, pw] = makeCanvas(512, 512);
  pw.fillStyle = '#5c3c4c';
  pw.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) {
    pw.fillStyle = '#754e61';
    pw.fillRect(x, 0, 30, 355);
    pw.fillStyle = 'rgba(244,195,212,0.12)';
    pw.fillRect(x + 30, 0, 4, 355);
  }
  // Faixa dourada/creme de doceria
  pw.fillStyle = '#d7b4a2';
  pw.fillRect(0, 352, 512, 14);
  pw.fillStyle = '#a83c58';
  pw.fillRect(0, 344, 512, 8);
  // Lambril de madeira escura na parte inferior
  pw.fillStyle = '#2d1f24';
  pw.fillRect(0, 366, 512, 146);
  for (let x = 0; x < 512; x += 64) {
    pw.strokeStyle = '#473038';
    pw.lineWidth = 3;
    pw.strokeRect(x + 8, 382, 48, 110);
  }
  addGrimeAndCracks(pw, 512, 512, rand, 500, 6);
  const pastelWall = finishTexture(pwC, aniso, 2, 1);

  // Parede do Escritório (painel escuro quente + papel de parede vintagedo)
  const [owC, ow] = makeCanvas(512, 512);
  ow.fillStyle = '#4a353d';
  ow.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 48) {
    ow.fillStyle = '#5c424c';
    ow.fillRect(x, 0, 20, 330);
  }
  ow.fillStyle = '#2b1b18';
  ow.fillRect(0, 330, 512, 182);
  ow.fillStyle = '#8b6548';
  ow.fillRect(0, 326, 512, 10);
  for (let x = 0; x < 512; x += 96) {
    ow.strokeStyle = '#472c25';
    ow.lineWidth = 4;
    ow.strokeRect(x + 12, 348, 72, 142);
  }
  addGrimeAndCracks(ow, 512, 512, rand, 450, 5);
  const officeWoodWall = finishTexture(owC, aniso, 2, 1);

  // Azulejo de parede sujo com mancha de umidade (Cozinha e Banheiro)
  const [twC, tw] = makeCanvas(256, 256);
  tw.fillStyle = '#42515c';
  tw.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 4; x++) {
      tw.fillStyle = (x + y) % 2 === 0 ? '#697b88' : '#586976';
      tw.fillRect(x * 64 + 2, y * 32 + 2, 60, 28);
    }
  }
  // Mancha de água/ferrugem
  const rust = tw.createLinearGradient(0, 175, 0, 256);
  rust.addColorStop(0, 'rgba(65,38,18,0)');
  rust.addColorStop(1, 'rgba(65,38,18,0.45)');
  tw.fillStyle = rust;
  tw.fillRect(0, 175, 256, 81);
  addGrimeAndCracks(tw, 256, 256, rand, 280, 4);
  const tileWall = finishTexture(twC, aniso, 3, 1);

  // Veludo marrom (fallback)
  const [vwC, vw] = makeCanvas(256, 256);
  vw.fillStyle = '#4e3932';
  vw.fillRect(0, 0, 256, 256);
  addGrimeAndCracks(vw, 256, 256, rand, 320, 4);
  const velvetWall = finishTexture(vwC, aniso, 2, 1);

  // Mural de floresta em tons bege e névoa quente (Quarto do Meowl — fiel à imagem oficial!)
  const [fwC, fw] = makeCanvas(512, 512);
  const sky = fw.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#c8b397');
  sky.addColorStop(0.55, '#ad9374');
  sky.addColorStop(1, '#5d4735');
  fw.fillStyle = sky;
  fw.fillRect(0, 0, 512, 512);
  // Troncos em silhuetas com profundidade atmosférica
  const layerColors = ['#9c8467', '#7b6147', '#4e3b2b'];
  layerColors.forEach((col, li) => {
    fw.fillStyle = col;
    const count = 8 + li * 3;
    for (let i = 0; i < count; i++) {
      const tx = rand() * 512;
      const twid = 12 + li * 10 + rand() * 14;
      fw.fillRect(tx, 0, twid, 512);
      // Galhos
      if (li > 0) {
        fw.beginPath();
        fw.moveTo(tx + twid / 2, 100 + rand() * 200);
        fw.lineTo(tx + (rand() > 0.5 ? 70 : -70), 60 + rand() * 160);
        fw.lineWidth = 6 + li * 2;
        fw.strokeStyle = col;
        fw.stroke();
      }
    }
    // Folhagem difusa
    fw.fillStyle = li === 2 ? 'rgba(65,50,34,0.45)' : 'rgba(130,108,78,0.28)';
    for (let f = 0; f < 16; f++) {
      fw.beginPath();
      fw.arc(rand() * 512, 40 + rand() * 160, 28 + rand() * 44, 0, Math.PI * 2);
      fw.fill();
    }
  });
  // Rodapé de madeira no quarto do Meowl
  fw.fillStyle = '#312319';
  fw.fillRect(0, 420, 512, 92);
  const forestWall = finishTexture(fwC, aniso, 2, 1);

  // Concreto de parede industrial (Depósito / Quarto do Mateo)
  const [cwlC, cwl] = makeCanvas(256, 256);
  cwl.fillStyle = '#40434c';
  cwl.fillRect(0, 0, 256, 256);
  cwl.fillStyle = '#2d3038';
  cwl.fillRect(0, 188, 256, 68);
  cwl.fillStyle = '#d97706';
  cwl.fillRect(0, 182, 256, 6);
  addGrimeAndCracks(cwl, 256, 256, rand, 450, 7);
  const concreteWall = finishTexture(cwlC, aniso, 2, 1);

  // Piso anômalo roxo (Dimensão Grimace)
  const [vfC, vf] = makeCanvas(512, 512);
  vf.fillStyle = '#1b072c';
  vf.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      vf.fillStyle = (x + y) % 2 === 0 ? '#4c1d95' : '#1f0836';
      vf.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
    }
  }
  const vg = vf.createRadialGradient(256, 256, 30, 256, 256, 250);
  vg.addColorStop(0, 'rgba(216,180,254,0.35)');
  vg.addColorStop(1, 'rgba(15,4,28,0.5)');
  vf.fillStyle = vg;
  vf.fillRect(0, 0, 512, 512);
  const voidFloor = finishTexture(vfC, aniso, 2, 2);

  // Colcha acolchoada da cama principal
  const [bedC, bed] = makeCanvas(256, 256);
  bed.fillStyle = '#7e253e';
  bed.fillRect(0, 0, 256, 256);
  bed.strokeStyle = 'rgba(255,220,230,0.22)';
  bed.lineWidth = 3;
  for (let i = -256; i < 512; i += 32) {
    bed.beginPath();
    bed.moveTo(i, 0);
    bed.lineTo(i + 256, 256);
    bed.stroke();
    bed.beginPath();
    bed.moveTo(i + 256, 0);
    bed.lineTo(i, 256);
    bed.stroke();
  }
  const bedQuilt = finishTexture(bedC, aniso, 1, 1);

  // Vista noturna cinematográfica das janelas laterais (lua, nuvens, postes e silhuetas)
  const [winC, win] = makeCanvas(512, 384);
  const grad = win.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#040817');
  grad.addColorStop(0.55, '#121d42');
  grad.addColorStop(1, '#261836');
  win.fillStyle = grad;
  win.fillRect(0, 0, 512, 384);
  // Lua com halo
  const moonG = win.createRadialGradient(380, 90, 12, 380, 90, 95);
  moonG.addColorStop(0, '#eef4ff');
  moonG.addColorStop(0.28, 'rgba(180,205,255,0.45)');
  moonG.addColorStop(1, 'rgba(180,205,255,0)');
  win.fillStyle = moonG;
  win.fillRect(280, 0, 210, 190);
  win.fillStyle = '#eff5ff';
  win.beginPath();
  win.arc(380, 90, 28, 0, Math.PI * 2);
  win.fill();
  for (let i = 0; i < 85; i++) {
    win.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.6})`;
    win.fillRect(rand() * 512, rand() * 210, 2, 2);
  }
  // Árvores e prédios escuros
  win.fillStyle = '#070910';
  const buildings = [[0, 240, 88, 144], [98, 196, 74, 188], [190, 224, 96, 160], [310, 210, 82, 174], [412, 185, 100, 199]];
  for (const [bx, by, bw, bh] of buildings) {
    win.fillRect(bx, by, bw, bh);
    // Pequenas janelas acesas ao longe
    win.fillStyle = '#f59e0b';
    for (let wy = by + 18; wy < 340; wy += 28) {
      for (let wx = bx + 12; wx < bx + bw - 14; wx += 22) {
        if (rand() < 0.25) win.fillRect(wx, wy, 9, 12);
      }
    }
    win.fillStyle = '#070910';
  }
  const windowNight = finishTexture(winC, aniso, 1, 1);

  // Madeira de porta detalhada com painéis moldados
  const [drC, dr] = makeCanvas(256, 512);
  dr.fillStyle = '#4e3326';
  dr.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 16; i++) {
    dr.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,200,160,0.04)';
    dr.fillRect(i * 16, 0, 8, 512);
  }
  dr.strokeStyle = '#261710';
  dr.lineWidth = 10;
  dr.strokeRect(24, 28, 208, 190);
  dr.strokeRect(24, 248, 208, 232);
  dr.strokeStyle = '#75503e';
  dr.lineWidth = 3;
  dr.strokeRect(32, 36, 192, 174);
  dr.strokeRect(32, 256, 192, 216);
  const doorWood = finishTexture(drC, aniso);

  // Papelão de caixa de estoque
  const [cbC, cb] = makeCanvas(256, 256);
  cb.fillStyle = '#9c774d';
  cb.fillRect(0, 0, 256, 256);
  cb.fillStyle = '#c8aa7e';
  cb.fillRect(0, 110, 256, 36); // fita adesiva
  cb.fillStyle = 'rgba(30,20,10,0.55)';
  cb.font = 'bold 26px monospace';
  cb.textAlign = 'center';
  cb.fillText('DOCES', 128, 66);
  cb.fillText('FRÁGIL ▲', 128, 206);
  addGrimeAndCracks(cb, 256, 256, rand, 180, 2);
  const cardboard = finishTexture(cbC, aniso);

  // Tapete redondo do Meowl
  const [rgC, rg] = makeCanvas(256, 256);
  rg.fillStyle = '#6f513b';
  rg.fillRect(0, 0, 256, 256);
  for (let r = 120; r > 12; r -= 22) {
    rg.strokeStyle = r % 44 === 0 ? '#a98768' : '#4a3525';
    rg.lineWidth = 12;
    rg.beginPath();
    rg.arc(128, 128, r, 0, Math.PI * 2);
    rg.stroke();
  }
  const rugWoven = finishTexture(rgC, aniso);

  // Forro acústico manchado do teto
  const [ctC, ct] = makeCanvas(256, 256);
  ct.fillStyle = '#252126';
  ct.fillRect(0, 0, 256, 256);
  ct.strokeStyle = '#121014';
  ct.lineWidth = 4;
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ct.strokeRect(x, y, 64, 64);
    }
  }
  addGrimeAndCracks(ct, 256, 256, rand, 280, 3);
  const ceilingTile = finishTexture(ctC, aniso, 3, 3);

  // === 2. LETREIROS NEON & PÔSTERES ILUSTRADOS DA DOCERIA ===
  const signShopNeon = makeSignTexture('MEME SWEET SHOP', 'DOCES · SHAKES · NUGGETS', '#1c0f1a', '#f43f5e', '#fde68a', aniso);
  const signKitchen = makeSignTexture('COZINHA', 'ALIMENTOS & MÁQUINAS', '#0e1726', '#38bdf8', '#e0f2fe', aniso);
  const signBathroom = makeSignTexture('BANHEIRO', 'USO POR SUA CONTA', '#0d1a21', '#22d3ee', '#cffafe', aniso);
  const signMeowl = makeSignTexture('MEOWL', 'TRAGA NUGGETS', '#261b12', '#f59e0b', '#fef3c7', aniso);
  const signStorage = makeSignTexture('DEPÓSITO', 'ESTOQUE & FERRAMENTAS', '#1c1917', '#eab308', '#fef08a', aniso);
  const signMateo = makeSignTexture('MATEO O. ALGO', 'ACESSO RESTRITO', '#111827', '#60a5fa', '#dbeafe', aniso);

  const posterCandy = makeSignTexture('PROMOÇÃO!', 'COMBO DOÇURA 3 AM', '#4c1130', '#fb7185', '#fef08a', aniso, 320, 420);
  const posterNuggets = makeSignTexture('NUGGETS', 'OLHE BEM ANTES DE COMER', '#451a03', '#f59e0b', '#fde68a', aniso, 320, 420);
  const posterShake = makeSignTexture('SHAKE ESPECIAL', 'Beba com moderação', '#2e1065', '#c084fc', '#f5d0fe', aniso, 320, 420);
  const posterRules = makeSignTexture('TURNO DA NOITE', '12 AM ATÉ 6 AM', '#111827', '#94a3b8', '#f1f5f9', aniso, 320, 420);

  // Tela do monitor do escritório
  const [scC, sc] = makeCanvas(256, 192);
  sc.fillStyle = '#06151c';
  sc.fillRect(0, 0, 256, 192);
  sc.strokeStyle = '#22d3ee';
  sc.lineWidth = 3;
  sc.strokeRect(8, 8, 240, 176);
  sc.fillStyle = '#22d3ee';
  sc.font = 'bold 18px monospace';
  sc.fillText('CCTV ATIVO', 24, 38);
  sc.fillStyle = 'rgba(34,211,238,0.28)';
  sc.fillRect(24, 54, 96, 56);
  sc.fillRect(134, 54, 96, 56);
  sc.fillRect(24, 120, 96, 50);
  sc.fillRect(134, 120, 96, 50);
  const screenSecurity = finishTexture(scC, aniso);

  // === 3. TEXTURAS PBR + BUMP MAPS DOS 9 PERSONAGENS ===
  // Crosta crocante do nugget GEGAGEDIGEDAGEDAGO + bump
  const [nugC, nug] = makeCanvas(512, 512);
  const [nbC, nb] = makeCanvas(256, 256);
  nug.fillStyle = '#c88628';
  nug.fillRect(0, 0, 512, 512);
  nb.fillStyle = '#808080';
  nb.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 3 + rand() * 11;
    const bright = rand();
    nug.fillStyle = bright > 0.58 ? '#e3a845' : bright > 0.25 ? '#b46f1c' : '#7f470d';
    nug.beginPath();
    nug.arc(x, y, r, 0, Math.PI * 2);
    nug.fill();

    const bv = Math.floor(80 + bright * 145);
    nb.fillStyle = `rgb(${bv},${bv},${bv})`;
    nb.beginPath();
    nb.arc(x / 2, y / 2, r / 2, 0, Math.PI * 2);
    nb.fill();
  }
  const nuggetCrust = finishTexture(nugC, aniso);
  const nuggetBump = finishTexture(nbC, aniso, 1, 1, false);

  // Rosto Roblox "Man Face" embutido diretamente na textura UV do nugget (SEM plano flutuante!)
  const [nfwC, nfw] = makeCanvas(512, 512);
  nfw.drawImage(nugC, 0, 0);
  // Sobrancelhas grossas inclinadas, olhos semicerrados e sorriso torto característico
  nfw.save();
  nfw.translate(256, 240);
  // Sobrancelhas
  nfw.fillStyle = '#18100a';
  nfw.beginPath();
  nfw.moveTo(-104, -52);
  nfw.lineTo(-26, -62);
  nfw.lineTo(-22, -46);
  nfw.lineTo(-98, -36);
  nfw.closePath();
  nfw.fill();
  nfw.beginPath();
  nfw.moveTo(104, -52);
  nfw.lineTo(26, -62);
  nfw.lineTo(22, -46);
  nfw.lineTo(98, -36);
  nfw.closePath();
  nfw.fill();
  // Olhos
  for (const sx of [-1, 1]) {
    nfw.fillStyle = '#f8f5ef';
    nfw.strokeStyle = '#140c06';
    nfw.lineWidth = 6;
    nfw.beginPath();
    nfw.moveTo(sx * 28, -28);
    nfw.lineTo(sx * 92, -26);
    nfw.lineTo(sx * 88, 2);
    nfw.lineTo(sx * 32, 0);
    nfw.closePath();
    nfw.fill();
    nfw.stroke();
    nfw.fillStyle = '#111827';
    nfw.beginPath();
    nfw.arc(sx * 58, -13, 13, 0, Math.PI * 2);
    nfw.fill();
    nfw.fillStyle = '#ffffff';
    nfw.beginPath();
    nfw.arc(sx * 54, -17, 4, 0, Math.PI * 2);
    nfw.fill();
  }
  // Sorriso torto icônico + covinha
  nfw.strokeStyle = '#18100a';
  nfw.lineWidth = 9;
  nfw.lineCap = 'round';
  nfw.beginPath();
  nfw.moveTo(-64, 72);
  nfw.quadraticCurveTo(10, 96, 68, 56);
  nfw.stroke();
  nfw.lineWidth = 6;
  nfw.beginPath();
  nfw.moveTo(76, 46);
  nfw.quadraticCurveTo(86, 70, 68, 92);
  nfw.stroke();
  nfw.restore();
  const nuggetFaceWrap = finishTexture(nfwC, aniso);

  // Pelo rajado tabby do OIIAIOIIIAI & Meowl + bump
  const [tabC, tab] = makeCanvas(512, 512);
  const [tbC, tb] = makeCanvas(256, 256);
  tab.fillStyle = '#736559';
  tab.fillRect(0, 0, 512, 512);
  tb.fillStyle = '#808080';
  tb.fillRect(0, 0, 256, 256);
  // Listras orgânicas rajadas
  for (let y = 0; y < 512; y += 34) {
    tab.strokeStyle = y % 68 === 0 ? 'rgba(38,31,26,0.72)' : 'rgba(104,88,75,0.45)';
    tab.lineWidth = 13;
    tab.beginPath();
    for (let x = 0; x <= 512; x += 24) {
      const yy = y + Math.sin(x * 0.03 + y * 0.02) * 10;
      if (x === 0) tab.moveTo(x, yy);
      else tab.lineTo(x, yy);
    }
    tab.stroke();
  }
  // Fios de pelo
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const l = 5 + rand() * 9;
    tab.fillStyle = rand() > 0.5 ? 'rgba(218,205,188,0.18)' : 'rgba(28,22,18,0.22)';
    tab.fillRect(x, y, 2, l);
    tb.fillStyle = rand() > 0.5 ? '#b4b4b4' : '#4a4a4a';
    tb.fillRect(x / 2, y / 2, 1.5, l / 2);
  }
  const tabbyFur = finishTexture(tabC, aniso, 2, 2);
  const tabbyFurBump = finishTexture(tbC, aniso, 2, 2, false);

  // Pelo azul do Smurf Cat
  const [bfC, bf] = makeCanvas(256, 256);
  bf.fillStyle = '#4786b8';
  bf.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    bf.fillStyle = rand() > 0.5 ? 'rgba(140,202,245,0.24)' : 'rgba(26,56,88,0.26)';
    bf.fillRect(rand() * 256, rand() * 256, 2, 8);
  }
  const blueFur = finishTexture(bfC, aniso, 2, 2);

  // Pelagem branca fofa (calça Smurf Cat & barriga Meowl)
  const [wfC, wf] = makeCanvas(256, 256);
  wf.fillStyle = '#eae5dc';
  wf.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    wf.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(182,168,150,0.25)';
    wf.fillRect(rand() * 256, rand() * 256, 2, 9);
  }
  const whiteFluff = finishTexture(wfC, aniso, 2, 2);

  // Chapéu de cogumelo branco realista do Smurf Cat
  const [mcC, mc] = makeCanvas(256, 256);
  mc.fillStyle = '#ece6dc';
  mc.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    mc.fillStyle = rand() > 0.5 ? 'rgba(160,145,126,0.16)' : 'rgba(255,255,255,0.25)';
    mc.beginPath();
    mc.arc(rand() * 256, rand() * 256, 4 + rand() * 14, 0, Math.PI * 2);
    mc.fill();
  }
  const mushroomCap = finishTexture(mcC, aniso);

  // Lamelas marrons sob o chapéu de cogumelo
  const [mgC, mg] = makeCanvas(256, 256);
  mg.fillStyle = '#7e6549';
  mg.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    mg.strokeStyle = i % 2 === 0 ? '#4d3927' : '#bfa786';
    mg.lineWidth = 3;
    mg.beginPath();
    mg.moveTo(128, 128);
    mg.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128);
    mg.stroke();
  }
  const mushroomGills = finishTexture(mgC, aniso);

  // Penas de coruja marrons salpicadas (asas do Meowl)
  const [ofC, of] = makeCanvas(512, 512);
  of.fillStyle = '#7d4420';
  of.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 36) {
    for (let x = 0; x < 512; x += 40) {
      const ox = x + (Math.floor(y / 36) % 2 === 0 ? 0 : 20);
      of.fillStyle = (x + y) % 80 === 0 ? '#9c5c30' : '#633519';
      of.beginPath();
      of.ellipse(ox + 18, y + 18, 18, 24, 0, 0, Math.PI * 2);
      of.fill();
      of.strokeStyle = 'rgba(35,16,6,0.45)';
      of.lineWidth = 2;
      of.stroke();
      // Manchas claras típicas de coruja
      of.fillStyle = 'rgba(240,224,198,0.55)';
      of.beginPath();
      of.arc(ox + 14, y + 20, 4, 0, Math.PI * 2);
      of.arc(ox + 22, y + 26, 3, 0, Math.PI * 2);
      of.fill();
    }
  }
  const owlFeathers = finishTexture(ofC, aniso);

  // Barriga creme fofa de coruja com pequenas manchas
  const [obC, ob] = makeCanvas(256, 256);
  ob.fillStyle = '#ebe4d8';
  ob.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    ob.fillStyle = rand() > 0.7 ? 'rgba(130,96,68,0.16)' : 'rgba(255,255,255,0.28)';
    ob.fillRect(rand() * 256, rand() * 256, 3, 10);
  }
  const owlBelly = finishTexture(obC, aniso);

  // Porcelana industrial levemente envelhecida (Skibidi Toilet)
  const [pdC, pd] = makeCanvas(256, 256);
  pd.fillStyle = '#e5e2d8';
  pd.fillRect(0, 0, 256, 256);
  addGrimeAndCracks(pd, 256, 256, rand, 420, 4);
  const porcelainDirty = finishTexture(pdC, aniso);

  // Pele brilhante de morango vermelho com covinhas profundas + bump map (Strawberry Elephant)
  const [stC, st] = makeCanvas(512, 512);
  const [stbC, stb] = makeCanvas(512, 512);
  st.fillStyle = '#b91224';
  st.fillRect(0, 0, 512, 512);
  stb.fillStyle = '#dcdcdc';
  stb.fillRect(0, 0, 512, 512);
  for (let y = 26; y < 512; y += 54) {
    for (let x = 26; x < 512; x += 56) {
      const ox = x + (Math.floor(y / 54) % 2 === 0 ? 0 : 28);
      // Covinha escura ao redor da semente
      const g = st.createRadialGradient(ox, y, 4, ox, y, 24);
      g.addColorStop(0, '#4a040a');
      g.addColorStop(0.55, '#7e0a15');
      g.addColorStop(1, 'rgba(185,18,36,0)');
      st.fillStyle = g;
      st.beginPath();
      st.ellipse(ox, y, 18, 22, 0, 0, Math.PI * 2);
      st.fill();

      const bg = stb.createRadialGradient(ox, y, 2, ox, y, 22);
      bg.addColorStop(0, '#222222');
      bg.addColorStop(0.6, '#6e6e6e');
      bg.addColorStop(1, '#dcdcdc');
      stb.fillStyle = bg;
      stb.beginPath();
      stb.ellipse(ox, y, 17, 21, 0, 0, Math.PI * 2);
      stb.fill();

      // Semente dourada elevada
      st.fillStyle = '#eab308';
      st.beginPath();
      st.ellipse(ox, y, 6.2, 10.5, 0.12, 0, Math.PI * 2);
      st.fill();
      st.fillStyle = '#fef08a';
      st.beginPath();
      st.ellipse(ox - 1.8, y - 2.4, 2.2, 4.2, 0.12, 0, Math.PI * 2);
      st.fill();
      stb.fillStyle = '#ffffff';
      stb.beginPath();
      stb.ellipse(ox, y, 5.5, 9.5, 0.12, 0, Math.PI * 2);
      stb.fill();
    }
  }
  const strawberrySkin = finishTexture(stC, aniso, 2, 2);
  const strawberryBump = finishTexture(stbC, aniso, 2, 2, false);

  // Pelúcia roxa escura do Grimace + bump
  const [ppC, pp] = makeCanvas(512, 512);
  const [ppbC, ppb] = makeCanvas(256, 256);
  pp.fillStyle = '#532573';
  pp.fillRect(0, 0, 512, 512);
  ppb.fillStyle = '#808080';
  ppb.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 3 + rand() * 9;
    const hi = rand() > 0.5;
    pp.fillStyle = hi ? 'rgba(128,72,168,0.28)' : 'rgba(38,14,56,0.34)';
    pp.beginPath();
    pp.arc(x, y, r, 0, Math.PI * 2);
    pp.fill();
    ppb.fillStyle = hi ? '#bdbdbd' : '#424242';
    ppb.beginPath();
    ppb.arc(x / 2, y / 2, r / 2, 0, Math.PI * 2);
    ppb.fill();
  }
  const purplePlush = finishTexture(ppC, aniso, 2, 2);
  const purplePlushBump = finishTexture(ppbC, aniso, 2, 2, false);

  // Logo NASA detalhado (polo azul-marinho e crachá do Mateo O. Algo)
  const [nlC, nl] = makeCanvas(256, 256);
  nl.clearRect(0, 0, 256, 256);
  nl.fillStyle = '#0f3f9e';
  nl.beginPath();
  nl.arc(128, 128, 112, 0, Math.PI * 2);
  nl.fill();
  nl.strokeStyle = 'rgba(255,255,255,0.65)';
  nl.lineWidth = 4;
  nl.stroke();
  // Estrelinhas bordadas no fundo azul
  nl.fillStyle = '#ffffff';
  for (let i = 0; i < 24; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 20 + ((i * 37) % 80);
    nl.beginPath();
    nl.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, i % 5 === 0 ? 3 : 1.7, 0, Math.PI * 2);
    nl.fill();
  }
  // Órbita branca fina
  nl.save();
  nl.translate(128, 128);
  nl.rotate(-0.42);
  nl.strokeStyle = '#e5e7eb';
  nl.lineWidth = 5;
  nl.beginPath();
  nl.ellipse(0, 0, 96, 36, 0, 0, Math.PI * 2);
  nl.stroke();
  nl.restore();
  // Vetor vermelho clássico
  nl.strokeStyle = '#ef4444';
  nl.lineWidth = 14;
  nl.lineCap = 'round';
  nl.beginPath();
  nl.moveTo(28, 166);
  nl.quadraticCurveTo(126, 48, 224, 158);
  nl.stroke();
  nl.fillStyle = '#ffffff';
  nl.font = 'bold 58px sans-serif';
  nl.textAlign = 'center';
  nl.textBaseline = 'middle';
  nl.fillText('NASA', 128, 134);
  const nasaLogo = finishTexture(nlC, aniso);

  // Patch da bandeira americana (referência do traje espacial do Mateo)
  const [ufC, uf] = makeCanvas(160, 100);
  uf.fillStyle = '#f1f5f9';
  uf.fillRect(0, 0, 160, 100);
  for (let i = 0; i < 13; i++) {
    if (i % 2 === 0) {
      uf.fillStyle = '#b91c1c';
      uf.fillRect(0, (i * 100) / 13, 160, 100 / 13 + 0.5);
    }
  }
  uf.fillStyle = '#1e3a8a';
  uf.fillRect(0, 0, 70, (7 * 100) / 13);
  uf.fillStyle = '#ffffff';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      uf.beginPath();
      uf.arc(8 + c * 10.5, 6.5 + r * 9.8, 1.8, 0, Math.PI * 2);
      uf.fill();
    }
  }
  uf.strokeStyle = 'rgba(0,0,0,0.35)';
  uf.lineWidth = 4;
  uf.strokeRect(2, 2, 156, 96);
  const usFlagPatch = finishTexture(ufC, aniso);

  // Patinha moldada da Lixeira Freddy Fazbear
  const [fpC, fp] = makeCanvas(256, 256);
  fp.fillStyle = '#6f4b32';
  fp.fillRect(0, 0, 256, 256);
  fp.fillStyle = '#472d1b';
  fp.beginPath();
  fp.ellipse(128, 152, 56, 44, 0, 0, Math.PI * 2);
  fp.fill();
  for (const [px, py] of [[74, 86], [128, 66], [182, 86]]) {
    fp.beginPath();
    fp.ellipse(px, py, 22, 26, 0, 0, Math.PI * 2);
    fp.fill();
  }
  const freddyPawPad = finishTexture(fpC, aniso);

  // Tecido cáqui twill da calça cargo do Mateo (com trama, costuras e dobras suaves)
  const [cfC, cf] = makeCanvas(512, 512);
  cf.fillStyle = '#858068';
  cf.fillRect(0, 0, 512, 512);
  for (let i = -512; i < 1024; i += 6) {
    cf.strokeStyle = i % 12 === 0 ? 'rgba(0,0,0,0.055)' : 'rgba(255,255,240,0.03)';
    cf.lineWidth = 2;
    cf.beginPath();
    cf.moveTo(i, 0);
    cf.lineTo(i + 512, 512);
    cf.stroke();
  }
  // Sombreamento sutil de dobras de tecido
  for (let f = 0; f < 16; f++) {
    const fy = rand() * 512;
    const g = cf.createLinearGradient(0, fy - 18, 0, fy + 18);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, rand() > 0.5 ? 'rgba(28,26,18,0.12)' : 'rgba(235,230,210,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cf.fillStyle = g;
    cf.fillRect(0, fy - 18, 512, 36);
  }
  const cargoFabric = finishTexture(cfC, aniso, 2, 2);

  // Tecido piqué azul-marinho da polo do Mateo (com trama realista e vincos suaves)
  const [plC, pl] = makeCanvas(512, 512);
  pl.fillStyle = '#121d33';
  pl.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 6) {
    for (let x = (y % 12 === 0 ? 0 : 3); x < 512; x += 6) {
      pl.fillStyle = (x + y) % 12 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.14)';
      pl.fillRect(x, y, 3, 3);
    }
  }
  for (let f = 0; f < 14; f++) {
    const fy = rand() * 512;
    const g = pl.createLinearGradient(0, fy - 24, 0, fy + 24);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, rand() > 0.5 ? 'rgba(4,8,18,0.2)' : 'rgba(90,120,175,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    pl.fillStyle = g;
    pl.fillRect(0, fy - 24, 512, 48);
  }
  const poloFabric = finishTexture(plC, aniso, 2, 2);

  // Pele quente realista do Mateo O. Algo (mãos, pescoço, orelhas)
  const [msC, ms] = makeCanvas(256, 256);
  ms.fillStyle = '#d3a28b';
  ms.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ms.fillStyle = rand() > 0.5 ? 'rgba(244,204,182,0.12)' : 'rgba(155,95,78,0.12)';
    ms.beginPath();
    ms.arc(x, y, 1 + rand() * 4, 0, Math.PI * 2);
    ms.fill();
  }
  const mateoSkin = finishTexture(msC, aniso);

  // Textura PBR sutil para a cabeça 3D ESCULPIDA do Mateo (olhos, nariz, boca e vincos são geometria real!)
  const [mhC, mh] = makeCanvas(512, 256);
  mh.fillStyle = '#d3a28b';
  mh.fillRect(0, 0, 512, 256);
  // Rubor quente nas bochechas e leve brilho oleoso realista na testa
  for (const sx of [-1, 1]) {
    const cheek = mh.createRadialGradient(256 + sx * 42, 144, 6, 256 + sx * 42, 144, 42);
    cheek.addColorStop(0, 'rgba(196,102,92,0.34)');
    cheek.addColorStop(1, 'rgba(196,102,92,0)');
    mh.fillStyle = cheek;
    mh.fillRect(160, 90, 192, 110);
  }
  const browTop = mh.createRadialGradient(256, 66, 8, 256, 72, 74);
  browTop.addColorStop(0, 'rgba(255,232,216,0.28)');
  browTop.addColorStop(1, 'rgba(255,232,216,0)');
  mh.fillStyle = browTop;
  mh.fillRect(170, 10, 172, 120);
  // Sombreamento sutil nas órbitas e têmporas para profundidade fotográfica
  for (const sx of [-1, 1]) {
    const sock = mh.createRadialGradient(256 + sx * 28, 112, 4, 256 + sx * 28, 112, 26);
    sock.addColorStop(0, 'rgba(105,60,52,0.42)');
    sock.addColorStop(1, 'rgba(105,60,52,0)');
    mh.fillStyle = sock;
    mh.fillRect(190, 80, 132, 68);
  }
  // Leve sombreado nas dobras do sorriso (bigode chinês) e contorno do queixo
  mh.strokeStyle = 'rgba(118,68,58,0.45)';
  mh.lineWidth = 4;
  mh.lineCap = 'round';
  mh.beginPath();
  mh.moveTo(222, 136);
  mh.quadraticCurveTo(206, 158, 218, 180);
  mh.moveTo(290, 136);
  mh.quadraticCurveTo(306, 158, 294, 180);
  mh.stroke();
  // Textura sutil de poros e barba rala
  for (let i = 0; i < 2400; i++) {
    const px = rand() * 512;
    const py = rand() * 256;
    const isStubble = py > 158 && Math.abs(px - 256) < 75;
    mh.fillStyle = isStubble
      ? 'rgba(84,62,56,0.14)'
      : rand() > 0.5
        ? 'rgba(255,222,202,0.08)'
        : 'rgba(130,82,66,0.08)';
    mh.fillRect(px, py, 2, 2);
  }
  const mateoHeadWrap = finishTexture(mhC, aniso);

  // Cabeça UV-mapped do Skibidi Toilet (SEM plano flutuante, com sombreamento 3D real!)
  const skibidiHeadWrap = createHumanoidHeadTexture(
    '#be906d',
    CHARACTER_REFERENCE_IMAGES[CharacterId.SKIBIDI_TOILET],
    { sx: 0.24, sy: 0.18, sw: 0.45, sh: 0.35 },
    aniso,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w / 2 - 28, h / 2 - 14, 10, 0, Math.PI * 2);
      ctx.arc(w / 2 + 28, h / 2 - 14, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(w / 2 - 28, h / 2 - 14, 4, 0, Math.PI * 2);
      ctx.arc(w / 2 + 28, h / 2 - 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a0c0a';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 + 18, 34, 0, Math.PI);
      ctx.fill();
    }
  );

  const all = [
    checkerFloor,
    woodFloor,
    tileFloor,
    concreteFloor,
    pastelWall,
    officeWoodWall,
    tileWall,
    velvetWall,
    forestWall,
    concreteWall,
    voidFloor,
    bedQuilt,
    windowNight,
    doorWood,
    cardboard,
    rugWoven,
    ceilingTile,
    signShopNeon,
    signKitchen,
    signBathroom,
    signMeowl,
    signStorage,
    signMateo,
    posterCandy,
    posterNuggets,
    posterShake,
    posterRules,
    screenSecurity,
    nuggetCrust,
    nuggetBump,
    nuggetFaceWrap,
    tabbyFur,
    tabbyFurBump,
    blueFur,
    whiteFluff,
    mushroomCap,
    mushroomGills,
    owlFeathers,
    owlBelly,
    porcelainDirty,
    strawberrySkin,
    strawberryBump,
    purplePlush,
    purplePlushBump,
    nasaLogo,
    usFlagPatch,
    freddyPawPad,
    cargoFabric,
    poloFabric,
    mateoSkin,
    mateoHeadWrap,
    skibidiHeadWrap,
  ];

  // === A APARIÇÃO: rosto pálido monocromático granulado gritando (referência real ash baby) ===
  const [afC, af] = makeCanvas(512, 256);
  // Base pálida cinza-esbranquiçada granulada (sem capuz preto nas laterais da cabeça!)
  af.fillStyle = '#cfcfd4';
  af.fillRect(0, 0, 512, 256);
  // Iluminação frontal dramática em preto e branco, levemente sombreada na nuca/têmporas
  const afVig = af.createRadialGradient(256, 118, 28, 256, 126, 185);
  afVig.addColorStop(0, '#f4f4f6');
  afVig.addColorStop(0.45, '#dadade');
  afVig.addColorStop(0.75, '#9d9da4');
  afVig.addColorStop(1, '#4b4b52');
  af.fillStyle = afVig;
  af.fillRect(0, 0, 512, 256);

  // Sombra sutil na testa esquerda (efeito chiaroscuro da foto original)
  const foreShadow = af.createRadialGradient(206, 72, 10, 212, 76, 72);
  foreShadow.addColorStop(0, 'rgba(30,30,36,0.42)');
  foreShadow.addColorStop(1, 'rgba(30,30,36,0)');
  af.fillStyle = foreShadow;
  af.fillRect(140, 10, 140, 120);

  // Sobrancelhas contraídas + olhos fortemente apertados (squinted) e fundos
  for (const sx of [-1, 1]) {
    const ex = 256 + sx * 29;
    // Órbita sombreada
    const sock = af.createRadialGradient(ex, 96, 3, ex, 96, 22);
    sock.addColorStop(0, 'rgba(18,18,22,0.85)');
    sock.addColorStop(0.6, 'rgba(55,55,62,0.42)');
    sock.addColorStop(1, 'rgba(90,90,96,0)');
    af.fillStyle = sock;
    af.beginPath();
    af.ellipse(ex, 96, 21, 14, sx * 0.14, 0, Math.PI * 2);
    af.fill();
    // Fenda escura estreita dos olhos apertados
    af.fillStyle = '#09090c';
    af.beginPath();
    af.ellipse(ex, 96, 12, 4.4, sx * -0.1, 0, Math.PI * 2);
    af.fill();
    // Ruga sob o olho
    af.strokeStyle = 'rgba(25,25,30,0.45)';
    af.lineWidth = 2;
    af.beginPath();
    af.arc(ex, 98, 12, 0.25, Math.PI - 0.25);
    af.stroke();
  }

  // Nariz curto com sombra marcada na base e narinas abertas
  const noseShade = af.createRadialGradient(256, 122, 4, 256, 122, 22);
  noseShade.addColorStop(0, 'rgba(38,38,44,0.68)');
  noseShade.addColorStop(1, 'rgba(38,38,44,0)');
  af.fillStyle = noseShade;
  af.beginPath();
  af.ellipse(256, 122, 20, 12, 0, 0, Math.PI * 2);
  af.fill();
  af.fillStyle = '#0f0f13';
  af.beginPath();
  af.ellipse(247, 123, 5, 3.8, 0.25, 0, Math.PI * 2);
  af.ellipse(265, 123, 5, 3.8, -0.25, 0, Math.PI * 2);
  af.fill();

  // Grande boca escancarada em grito (oval/triangular alongada com profundidade e língua visível)
  const mouthGrad = af.createRadialGradient(256, 168, 8, 256, 170, 52);
  mouthGrad.addColorStop(0, '#040406');
  mouthGrad.addColorStop(0.68, '#0c0c10');
  mouthGrad.addColorStop(0.92, '#3d3d44');
  mouthGrad.addColorStop(1, '#7a7a82');
  af.fillStyle = mouthGrad;
  af.beginPath();
  af.moveTo(256, 134);
  af.bezierCurveTo(286, 134, 293, 158, 286, 192);
  af.bezierCurveTo(278, 218, 234, 218, 226, 192);
  af.bezierCurveTo(219, 158, 226, 134, 256, 134);
  af.closePath();
  af.fill();

  // Língua pálida sombreada na base interna da boca
  const tongueGrad = af.createRadialGradient(252, 186, 3, 252, 188, 22);
  tongueGrad.addColorStop(0, '#9e9ea6');
  tongueGrad.addColorStop(0.65, '#66666e');
  tongueGrad.addColorStop(1, 'rgba(18,18,22,0)');
  af.fillStyle = tongueGrad;
  af.beginPath();
  af.ellipse(250, 188, 12, 22, -0.18, 0, Math.PI * 2);
  af.fill();

  // Vincos profundos de tensão nas bochechas contornando o grito
  af.strokeStyle = 'rgba(18,18,22,0.72)';
  af.lineWidth = 4.5;
  af.lineCap = 'round';
  af.beginPath();
  af.moveTo(222, 132);
  af.quadraticCurveTo(206, 174, 228, 212);
  af.moveTo(290, 132);
  af.quadraticCurveTo(306, 174, 284, 212);
  af.stroke();
  af.strokeStyle = 'rgba(245,245,248,0.45)';
  af.lineWidth = 2.5;
  af.beginPath();
  af.moveTo(216, 136);
  af.quadraticCurveTo(201, 174, 222, 208);
  af.moveTo(296, 136);
  af.quadraticCurveTo(311, 174, 290, 208);
  af.stroke();

  // Granulação fotográfica monocromática pesada (fiel à estética vintage da imagem)
  for (let i = 0; i < 6500; i++) {
    const gx = rand() * 512;
    const gy = rand() * 256;
    const sz = rand() > 0.78 ? 3 : 2;
    const shade = rand() > 0.5 ? `rgba(255,255,255,${0.08 + rand() * 0.14})` : `rgba(0,0,0,${0.12 + rand() * 0.18})`;
    af.fillStyle = shade;
    af.fillRect(gx, gy, sz, sz);
  }
  const apparitionFace = finishTexture(afC, aniso);

  // Corpo/ombros e monte de cinzas: cinza-esbranquiçado granulado (NÃO preto sólido)
  const [abC, ab] = makeCanvas(256, 256);
  const abGrad = ab.createLinearGradient(0, 0, 0, 256);
  abGrad.addColorStop(0, '#dedee3');
  abGrad.addColorStop(0.5, '#b6b6be');
  abGrad.addColorStop(0.85, '#82828a');
  abGrad.addColorStop(1, '#585860');
  ab.fillStyle = abGrad;
  ab.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 1.5 + rand() * 6;
    const h = 1.5 + rand() * 5;
    const bright = rand();
    ab.fillStyle =
      bright > 0.65
        ? `rgba(242,242,246,${0.18 + rand() * 0.32})`
        : bright > 0.3
          ? `rgba(115,115,122,${0.22 + rand() * 0.3})`
          : `rgba(34,34,40,${0.25 + rand() * 0.35})`;
    ab.fillRect(x, y, w, h);
  }
  const apparitionBody = finishTexture(abC, aniso);

  // Sprite suave de partícula de poeira/cinza
  const [dpC, dp] = makeCanvas(64, 64);
  const dpg = dp.createRadialGradient(32, 32, 2, 32, 32, 30);
  dpg.addColorStop(0, 'rgba(235,235,242,0.95)');
  dpg.addColorStop(0.45, 'rgba(180,180,190,0.55)');
  dpg.addColorStop(1, 'rgba(120,120,130,0)');
  dp.fillStyle = dpg;
  dp.fillRect(0, 0, 64, 64);
  const dustParticle = finishTexture(dpC, aniso);

  all.push(apparitionFace, apparitionBody, dustParticle);

  return {
    checkerFloor,
    woodFloor,
    tileFloor,
    concreteFloor,
    pastelWall,
    officeWoodWall,
    tileWall,
    velvetWall,
    forestWall,
    concreteWall,
    voidFloor,
    bedQuilt,
    windowNight,
    doorWood,
    cardboard,
    rugWoven,
    ceilingTile,
    signShopNeon,
    signKitchen,
    signBathroom,
    signMeowl,
    signStorage,
    signMateo,
    posterCandy,
    posterNuggets,
    posterShake,
    posterRules,
    screenSecurity,
    nuggetCrust,
    nuggetBump,
    nuggetFaceWrap,
    tabbyFur,
    tabbyFurBump,
    blueFur,
    whiteFluff,
    mushroomCap,
    mushroomGills,
    owlFeathers,
    owlBelly,
    porcelainDirty,
    strawberrySkin,
    strawberryBump,
    purplePlush,
    purplePlushBump,
    nasaLogo,
    usFlagPatch,
    freddyPawPad,
    cargoFabric,
    poloFabric,
    mateoSkin,
    mateoHeadWrap,
    skibidiHeadWrap,
    apparitionFace,
    apparitionBody,
    dustParticle,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
