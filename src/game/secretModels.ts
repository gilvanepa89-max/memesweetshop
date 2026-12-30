/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { buildApparition } from './models';
import { GameTextureSet } from './textures';
import { SecretCharacterId } from './types';

/**
 * Modelos 3D esculpidos para os 8 personagens secretos do MEME SWEET SHOP.
 * Todos possuem pivô apoiado em y = 0, geometria leve (adequada para Intel UHD)
 * e materiais PBR reais. Nenhum destes modelos é exibido na galeria pública antes da descoberta.
 */
export interface SecretModelHandle {
  group: THREE.Group;
  body: THREE.Object3D;
  head?: THREE.Object3D;
  extra?: THREE.Object3D;
  tail?: THREE.Object3D;
  rainbowSegs?: THREE.Mesh[];
  stars?: THREE.Mesh[];
  setDissolve?: (ratio: number, elapsed: number) => void;
  updateAnim: (elapsed: number, activePhase: number) => void;
  dispose: () => void;
}

function disposeTree(root: THREE.Object3D): void {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) geos.add(m.geometry);
    if (m.material) {
      if (Array.isArray(m.material)) m.material.forEach((x) => mats.add(x));
      else mats.add(m.material);
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

export function createSecretModel(id: SecretCharacterId, tex: GameTextureSet): SecretModelHandle {
  switch (id) {
    case 'troll_face':
      return buildTrollFace();
    case 'cara_virando_po': {
      const app = buildApparition(tex);
      return {
        group: app.group,
        body: app.body,
        head: app.head,
        setDissolve: app.setDissolve,
        updateAnim: (elapsed: number, activePhase: number) => {
          app.armL.rotation.z = Math.sin(elapsed * 9) * 0.08 * activePhase;
          app.armR.rotation.z = -Math.sin(elapsed * 9 + 0.5) * 0.08 * activePhase;
          app.head.rotation.z = Math.sin(elapsed * 5.2) * 0.07;
        },
        dispose: () => disposeTree(app.group),
      };
    }
    case 'nyan_cat':
      return buildNyanCat();
    case 'doge':
      return buildDoge();
    case 'pepe_frog':
      return buildPepeFrog();
    case 'cheems':
      return buildCheems();
    case 'big_knuckles':
      return buildBigKnuckles();
    case 'gatola_cartola':
      return buildGatolaCartola();
  }
}

/** 1. TROLL FACE — Cabeça branca esculpida com sorriso enorme, dentes marcados, queixo saliente e contorno preto. */
function buildTrollFace(): SecretModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.72 });
  const inkMat = new THREE.MeshStandardMaterial({ color: 0x0d0d10, roughness: 0.85 });
  const shadowSuitMat = new THREE.MeshStandardMaterial({ color: 0x16161c, roughness: 0.92 });
  const cavityMat = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 1.0 });

  // Tronco fino sombreado de desenho em preto-e-branco
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.95, 10), shadowSuitMat);
  torso.position.y = 0.52;
  torso.castShadow = true;
  body.add(torso);

  const armGeo = new THREE.CylinderGeometry(0.038, 0.032, 0.58, 7);
  const armL = new THREE.Mesh(armGeo, shadowSuitMat);
  armL.position.set(-0.22, 0.78, 0.05);
  armL.rotation.z = 0.42;
  const armR = new THREE.Mesh(armGeo, shadowSuitMat);
  armR.position.set(0.22, 0.78, 0.05);
  armR.rotation.z = -0.42;
  body.add(armL, armR);

  // Cabeça grande e larga assimétrica
  const head = new THREE.Group();
  head.position.set(0, 1.38, 0);

  // Contorno externo (efeito traço de nanquim grosso)
  const outline = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), inkMat);
  outline.scale.set(1.22, 0.95, 0.86);
  head.add(outline);

  // Volume principal branco frontal/esculpido
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.39, 20, 16), whiteMat);
  cranium.scale.set(1.2, 0.93, 0.84);
  cranium.position.set(0, 0.01, 0.025);
  cranium.castShadow = true;
  head.add(cranium);

  // Queixo saliente e curvo típico
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), whiteMat);
  chin.scale.set(1.18, 0.72, 0.88);
  chin.position.set(0.05, -0.25, 0.2);
  head.add(chin);

  // Rugas de bochecha pronunciadas (contornos pretos curvos)
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), whiteMat);
    cheek.scale.set(1.0, 0.68, 0.72);
    cheek.position.set(sx * 0.26, -0.02, 0.26);
    head.add(cheek);

    const wrinkle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 6, 12, Math.PI * 0.9), inkMat);
    wrinkle.position.set(sx * 0.27, 0.02, 0.31);
    wrinkle.rotation.z = sx === -1 ? 0.55 : -Math.PI - 0.55;
    head.add(wrinkle);

    // Sobrancelha torta maliciosa
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.03), inkMat);
    brow.position.set(sx * 0.14, 0.21, 0.31);
    brow.rotation.z = sx === -1 ? -0.18 : 0.26;
    head.add(brow);
  }

  // Olhos semicerrados olhando de lado
  for (const sx of [-1, 1]) {
    const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), inkMat);
    eyeSocket.scale.set(1.45, 0.56, 0.5);
    eyeSocket.position.set(sx * 0.14, 0.13, 0.3);
    head.add(eyeSocket);

    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), whiteMat);
    eyeWhite.scale.set(1.38, 0.48, 0.45);
    eyeWhite.position.set(sx * 0.14, 0.13, 0.325);
    head.add(eyeWhite);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), inkMat);
    pupil.position.set(sx * 0.14 + 0.035, 0.13, 0.352);
    head.add(pupil);
  }

  // Nariz curvado característico
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), whiteMat);
  nose.scale.set(0.85, 1.0, 1.25);
  nose.position.set(0.02, 0.03, 0.35);
  head.add(nose);
  const noseLine = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 5, 10, Math.PI), inkMat);
  noseLine.position.set(0.02, 0.02, 0.39);
  noseLine.rotation.z = Math.PI;
  head.add(noseLine);

  // Grande cavidade do sorriso curvado
  const grinBack = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.082, 8, 18, Math.PI), cavityMat);
  grinBack.position.set(0, 0.02, 0.27);
  grinBack.rotation.z = Math.PI;
  grinBack.scale.set(1.22, 0.92, 0.65);
  head.add(grinBack);

  // Fileiras de dentes brancos separados por traços escuros
  for (let i = -3; i <= 3; i++) {
    const t = i / 3.4;
    const tx = t * 0.25;
    const ty = -0.14 + (t * t) * 0.11;
    const tz = 0.33 - Math.abs(t) * 0.06;
    const toothTop = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.058, 0.028), whiteMat);
    toothTop.position.set(tx, ty + 0.038, tz);
    toothTop.rotation.z = t * 0.52;
    toothTop.rotation.y = -t * 0.38;
    head.add(toothTop);

    const toothBot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.046, 0.026), whiteMat);
    toothBot.position.set(tx, ty - 0.032, tz);
    toothBot.rotation.z = t * 0.52;
    toothBot.rotation.y = -t * 0.38;
    head.add(toothBot);
  }

  // Linhas da testa
  for (let r = 0; r < 2; r++) {
    const crease = new THREE.Mesh(new THREE.BoxGeometry(0.32 - r * 0.06, 0.012, 0.02), inkMat);
    crease.position.set(0, 0.28 + r * 0.045, 0.28 - r * 0.03);
    head.add(crease);
  }

  body.add(head);
  group.visible = false;

  return {
    group,
    body,
    head,
    updateAnim: (elapsed: number, activePhase: number) => {
      body.position.y = Math.sin(elapsed * 3.1) * 0.045 * (0.4 + activePhase * 0.6);
      head.rotation.z = Math.sin(elapsed * 4.5) * 0.12;
      head.rotation.y = Math.sin(elapsed * 2.2) * 0.14;
      armL.rotation.z = 0.42 + Math.sin(elapsed * 6) * 0.14;
      armR.rotation.z = -0.42 - Math.sin(elapsed * 6) * 0.14;
    },
    dispose: () => disposeTree(group),
  };
}

/** 3. NYAN CAT — Gato cinza pixelado com corpo de Pop-Tart rosa, confeitos, arco-íris de 6 cores e estrelinhas. */
function buildNyanCat(): SecretModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 1.95; // Flutua bem alto no ar
  group.add(body);

  const crustMat = new THREE.MeshStandardMaterial({ color: 0xf4c486, roughness: 0.72 });
  const frostMat = new THREE.MeshStandardMaterial({ color: 0xff8ed4, roughness: 0.45, emissive: 0x44102b, emissiveIntensity: 0.25 });
  const sprinkleMat = new THREE.MeshStandardMaterial({ color: 0xe11d74, roughness: 0.35, emissive: 0x9d174d, emissiveIntensity: 0.4 });
  const outlineMat = new THREE.MeshStandardMaterial({ color: 0x111118, roughness: 0.85 });
  const grayCatMat = new THREE.MeshStandardMaterial({ color: 0x8d929c, roughness: 0.75 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xff8fa3, roughness: 0.5, emissive: 0xff5c8a, emissiveIntensity: 0.3 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.5 });

  // Corpo de Pop-Tart em blocos pixel-3D (eixo +X é a frente do voo)
  const crustOuter = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.26), outlineMat);
  body.add(crustOuter);

  const crust = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.28), crustMat);
  body.add(crust);

  const frost = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.31), frostMat);
  body.add(frost);

  // Confeitos rosa-choque dos dois lados
  const sprinkleCoords = [
    [-0.22, 0.11], [-0.08, -0.05], [0.06, 0.12], [0.19, -0.02],
    [-0.18, -0.11], [0.14, -0.13], [-0.02, 0.04], [0.24, 0.09],
  ];
  for (const [sx, sy] of sprinkleCoords) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.335), sprinkleMat);
    sp.position.set(sx, sy, 0);
    body.add(sp);
  }

  // Cabeça cinza do gato na frente (+X)
  const head = new THREE.Group();
  head.position.set(0.46, -0.04, 0.05);
  const hOut = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.32), outlineMat);
  const hMain = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.27, 0.34), grayCatMat);
  head.add(hOut, hMain);

  // Orelhas pontudas pixel
  for (const sx of [-0.12, 0.12]) {
    const earO = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.28), outlineMat);
    earO.position.set(sx, 0.18, 0);
    const earI = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.3), grayCatMat);
    earI.position.set(sx, 0.175, 0);
    head.add(earO, earI);
  }

  // Olhos, bochechas rosa e boquinha em "w" nos dois lados (Z+ e Z-)
  for (const sz of [-1, 1]) {
    const faceZ = sz * 0.175;
    for (const ex of [-0.085, 0.09]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.02), outlineMat);
      eye.position.set(ex, 0.02, faceZ);
      const shine = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.025), eyeWhite);
      shine.position.set(ex - 0.012, 0.032, faceZ + sz * 0.004);
      head.add(eye, shine);
    }
    for (const cx of [-0.14, 0.145]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.048, 0.02), cheekMat);
      cheek.position.set(cx, -0.055, faceZ);
      head.add(cheek);
    }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.02), outlineMat);
    mouth.position.set(0.005, -0.068, faceZ);
    head.add(mouth);
  }
  body.add(head);

  // Patinhas e rabinho
  const legs: THREE.Mesh[] = [];
  for (const lx of [-0.36, -0.18, 0.16, 0.32]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.14), grayCatMat);
    leg.position.set(lx, -0.34, 0);
    body.add(leg);
    legs.push(leg);
  }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.1), grayCatMat);
  tail.position.set(-0.56, -0.08, 0);
  body.add(tail);

  // Trilha arco-íris articulada em 6 faixas e 6 segmentos
  const rainbowColors = [0xff2a2a, 0xff9f1a, 0xffee22, 0x33dd44, 0x1ea7ff, 0x8b3dff];
  const rainbowMats = rainbowColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.72, roughness: 0.4 })
  );
  const rainbowSegs: THREE.Mesh[] = [];
  for (let seg = 0; seg < 7; seg++) {
    for (let row = 0; row < 6; row++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.092, 0.16), rainbowMats[row]);
      strip.position.set(-0.62 - seg * 0.3, 0.23 - row * 0.092, -0.02);
      body.add(strip);
      rainbowSegs.push(strip);
    }
  }

  // Estrelinhas cintilantes flutuando ao redor
  const starMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6c5, emissiveIntensity: 0.95 });
  const stars: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), starMat);
    s.position.set(-0.9 + i * 0.36, (i % 2 === 0 ? 0.52 : -0.52), (i % 3 - 1) * 0.28);
    body.add(s);
    stars.push(s);
  }

  group.visible = false;
  return {
    group,
    body,
    head,
    tail,
    rainbowSegs,
    stars,
    updateAnim: (elapsed: number) => {
      body.position.y = 1.95 + Math.sin(elapsed * 5.2) * 0.18;
      head.position.y = -0.04 + Math.sin(elapsed * 10.4) * 0.025;
      tail.rotation.z = Math.sin(elapsed * 12) * 0.32;
      legs.forEach((l, i) => {
        l.position.x += 0;
        l.rotation.z = Math.sin(elapsed * 14 + i * 1.4) * 0.28;
      });
      for (let seg = 0; seg < 7; seg++) {
        const wave = Math.sin(elapsed * 11 - seg * 0.8) * 0.09;
        for (let row = 0; row < 6; row++) {
          rainbowSegs[seg * 6 + row].position.y = 0.23 - row * 0.092 + wave;
        }
      }
      stars.forEach((st, i) => {
        st.rotation.y = elapsed * 2.5 + i;
        const pulse = 0.75 + Math.sin(elapsed * 8 + i * 1.7) * 0.4;
        st.scale.setScalar(pulse);
      });
    },
    dispose: () => disposeTree(group),
  };
}

/** 4. DOGE — Shiba Inu dourado sentado, peito creme, sobrancelhas erguidas e olhar desconfiado de lado. */
function buildDoge(): SecretModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const goldFur = new THREE.MeshStandardMaterial({ color: 0xdfb164, roughness: 0.82 });
  const warmFur = new THREE.MeshStandardMaterial({ color: 0xc99644, roughness: 0.84 });
  const creamFur = new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 0.86 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.3 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf8f8f5, roughness: 0.2 });

  // Tronco deitado/sentado em almofada fofa
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), goldFur);
  torso.scale.set(0.95, 0.92, 1.32);
  torso.position.set(0, 0.3, -0.05);
  torso.castShadow = true;
  body.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), creamFur);
  chest.scale.set(0.98, 1.05, 0.75);
  chest.position.set(0, 0.32, 0.22);
  body.add(chest);

  // Patinhas dianteiras cruzadas clássicas do meme
  const pawL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.32, 10), creamFur);
  pawL.rotation.x = Math.PI / 2;
  pawL.rotation.z = 0.22;
  pawL.position.set(-0.08, 0.075, 0.34);
  const pawR = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.32, 10), creamFur);
  pawR.rotation.x = Math.PI / 2;
  pawR.rotation.z = -0.35;
  pawR.position.set(0.06, 0.11, 0.38);
  body.add(pawL, pawR);

  // Rabo enrolado atrás
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.055, 8, 12, Math.PI * 1.4), warmFur);
  tail.position.set(0.06, 0.34, -0.38);
  tail.rotation.y = Math.PI / 2;
  body.add(tail);

  // Cabeça grande Shiba com bochechas cheinhas e focinho creme
  const head = new THREE.Group();
  head.position.set(0, 0.68, 0.18);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 14), goldFur);
  skull.scale.set(1.12, 0.96, 1.0);
  skull.castShadow = true;
  head.add(skull);

  const cheekCream = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), creamFur);
  cheekCream.scale.set(1.15, 0.72, 0.85);
  cheekCream.position.set(0, -0.065, 0.1);
  head.add(cheekCream);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), creamFur);
  snout.scale.set(0.95, 0.76, 1.25);
  snout.position.set(0, -0.055, 0.24);
  head.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), blackMat);
  nose.scale.set(1.15, 0.82, 0.95);
  nose.position.set(0, -0.02, 0.355);
  head.add(nose);

  // Sorriso sutil preto
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.015, 0.02), blackMat);
  mouth.position.set(0, -0.085, 0.315);
  head.add(mouth);

  // Orelhas triangulares eretas
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.19, 4), warmFur);
    ear.position.set(sx * 0.16, 0.23, 0.02);
    ear.rotation.z = sx * -0.24;
    ear.rotation.x = 0.16;
    const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.13, 4), creamFur);
    earIn.position.set(sx * 0.155, 0.22, 0.05);
    earIn.rotation.z = sx * -0.24;
    earIn.rotation.x = 0.16;
    head.add(ear, earIn);
  }

  // Olhos clássicos side-eye (pupilas voltadas para a esquerda cética)
  for (const sx of [-1, 1]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), eyeWhite);
    sclera.position.set(sx * 0.095, 0.06, 0.22);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), blackMat);
    pupil.position.set(sx * 0.095 - 0.016, 0.065, 0.252);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.03), creamFur);
    brow.position.set(sx * 0.095, 0.135, 0.215);
    brow.rotation.z = sx === -1 ? 0.24 : -0.14;
    head.add(sclera, pupil, brow);
  }

  body.add(head);
  group.visible = false;

  return {
    group,
    body,
    head,
    tail,
    updateAnim: (elapsed: number) => {
      head.rotation.z = 0.1 + Math.sin(elapsed * 2.1) * 0.08;
      head.rotation.y = Math.sin(elapsed * 1.4) * 0.16;
      tail.rotation.x = Math.sin(elapsed * 5.2) * 0.25;
      chest.scale.y = 1.05 + Math.sin(elapsed * 2.4) * 0.04;
    },
    dispose: () => disposeTree(group),
  };
}

/** 5. PEPE THE FROG — Sapo verde triste com camiseta azul, olhos grandes caídos e boca marrom-bege para baixo. */
function buildPepeFrog(): SecretModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const frogGreen = new THREE.MeshStandardMaterial({ color: 0x5c9646, roughness: 0.68 });
  const darkGreen = new THREE.MeshStandardMaterial({ color: 0x3b662b, roughness: 0.78 });
  const shirtBlue = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.85 });
  const lipBrown = new THREE.MeshStandardMaterial({ color: 0xa46c4a, roughness: 0.62 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf9f9f6, roughness: 0.18 });
  const pupilBlack = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.12 });

  // Tronco caído / ombros curvados com camiseta azul
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.82, 14), shirtBlue);
  torso.position.y = 0.45;
  torso.castShadow = true;
  body.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 8, 14), darkGreen);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.84, 0.02);
  body.add(collar);

  // Cabeça larga de sapo
  const head = new THREE.Group();
  head.position.set(0, 1.15, 0.04);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), frogGreen);
  cranium.scale.set(1.22, 0.82, 1.0);
  cranium.castShadow = true;
  head.add(cranium);

  // Arcos duplos das sobrancelhas bulbosas
  for (const sx of [-1, 1]) {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), frogGreen);
    hump.scale.set(1.05, 0.92, 0.88);
    hump.position.set(sx * 0.16, 0.2, 0.06);
    head.add(hump);

    // Olhos esbugalhados brancos e pálpebras tristes
    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), eyeWhite);
    eyeball.scale.set(1.22, 0.78, 0.7);
    eyeball.position.set(sx * 0.16, 0.11, 0.28);
    head.add(eyeball);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), pupilBlack);
    pupil.position.set(sx * 0.15, 0.1, 0.345);
    head.add(pupil);

    const spec = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeWhite);
    spec.position.set(sx * 0.13, 0.125, 0.39);
    head.add(spec);

    // Pálpebra superior caída ("feels bad man")
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.052, 0.08), darkGreen);
    lid.position.set(sx * 0.16, 0.175, 0.3);
    lid.rotation.z = sx === -1 ? 0.18 : -0.18;
    head.add(lid);
  }

  // Lábios largos marrom-bege curvados para baixo
  const lipTop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 8, 18, Math.PI * 0.9), lipBrown);
  lipTop.position.set(0, -0.22, 0.29);
  lipTop.scale.set(1.18, 0.52, 0.8);
  lipTop.rotation.z = 0.15;
  head.add(lipTop);

  const lipBot = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.036, 8, 18, Math.PI * 0.86), lipBrown);
  lipBot.position.set(0, -0.26, 0.285);
  lipBot.scale.set(1.15, 0.48, 0.78);
  lipBot.rotation.z = 0.22;
  head.add(lipBot);

  body.add(head);
  group.visible = false;

  return {
    group,
    body,
    head,
    updateAnim: (elapsed: number) => {
      // Respiração pesada e suspiro cabisbaixo
      const sigh = Math.sin(elapsed * 1.35);
      head.rotation.x = 0.1 + sigh * 0.08;
      body.scale.y = 1 + sigh * 0.025;
      head.rotation.y = Math.sin(elapsed * 0.7) * 0.12;
    },
    dispose: () => disposeTree(group),
  };
}

/** 6. CHEEMS — Shiba Inu gorducho curvado em formato batata, olhar sonolento e sorriso tímido. */
function buildCheems(): SecretModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const fur = new THREE.MeshStandardMaterial({ color: 0xcca05d, roughness: 0.86 });
  const darkFur = new THREE.MeshStandardMaterial({ color: 0xa67c3e, roughness: 0.88 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf1e5cb, roughness: 0.88 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e1917, roughness: 0.38 });

  // Silhueta batata gorducha sentada/slumped
  const potato = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), fur);
  potato.scale.set(1.12, 0.96, 1.05);
  potato.position.set(0, 0.34, 0);
  potato.castShadow = true;
  body.add(potato);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), cream);
  belly.scale.set(0.95, 0.82, 0.72);
  belly.position.set(0, 0.28, 0.2);
  body.add(belly);

  // Patinhas curtas abertas
  for (const sx of [-1, 1]) {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), fur);
    paw.scale.set(1.1, 0.65, 1.45);
    paw.position.set(sx * 0.21, 0.055, 0.24);
    body.add(paw);
  }

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), darkFur);
  tail.position.set(-0.22, 0.24, -0.26);
  body.add(tail);

  // Cabeça inclinada gorducha sem pescoço marcado
  const head = new THREE.Group();
  head.position.set(0.03, 0.62, 0.14);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), fur);
  skull.scale.set(1.06, 0.9, 1.0);
  head.add(skull);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), cream);
  muzzle.scale.set(1.05, 0.76, 1.25);
  muzzle.position.set(0, -0.045, 0.22);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), darkMat);
  nose.position.set(0, -0.015, 0.335);
  head.add(nose);

  // Olhinhos pequenos semicerrados sonolentos
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), darkMat);
    eye.scale.set(1.2, 0.68, 0.7);
    eye.position.set(sx * 0.088, 0.06, 0.215);
    head.add(eye);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.15, 4), darkFur);
    ear.position.set(sx * 0.155, 0.195, 0);
    ear.rotation.z = sx * -0.45;
    head.add(ear);
  }

  // Sorriso tímido de canto
  const smirk = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.02), darkMat);
  smirk.position.set(0.015, -0.078, 0.31);
  smirk.rotation.z = -0.14;
  head.add(smirk);

  body.add(head);
  group.visible = false;

  return {
    group,
    body,
    head,
    updateAnim: (elapsed: number) => {
      body.scale.set(1 + Math.sin(elapsed * 2.2) * 0.028, 1 - Math.sin(elapsed * 2.2) * 0.028, 1);
      head.rotation.z = -0.08 + Math.sin(elapsed * 1.5) * 0.07;
    },
    dispose: () => disposeTree(group),
  };
}

/** 7. BIG KNUCKLES — Corpo largo magenta-vermelho, meia-lua branca no peito, dreads, olhos saltados e tênis coloridos. */
function buildBigKnuckles(): SecretModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const redMat = new THREE.MeshStandardMaterial({ color: 0xcc2048, roughness: 0.62 });
  const darkRed = new THREE.MeshStandardMaterial({ color: 0x991234, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4ece2, roughness: 0.75 });
  const muzzleMat = new THREE.MeshStandardMaterial({ color: 0xdca785, roughness: 0.74 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.25 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });

  // Corpo largo redondo quase esférico ("do u know da wae")
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), redMat);
  torso.scale.set(1.25, 0.92, 1.02);
  torso.position.set(0, 0.56, 0);
  torso.castShadow = true;
  body.add(torso);

  // Marca de meia-lua branca no peito
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 16, Math.PI), creamMat);
  crescent.position.set(0, 0.6, 0.37);
  crescent.rotation.z = Math.PI;
  crescent.rotation.x = -0.25;
  body.add(crescent);

  // Dreadlocks laterais e traseiros em volta do rosto
  for (let i = -3; i <= 3; i++) {
    if (Math.abs(i) < 1) continue;
    const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.26, 4, 8), darkRed);
    dread.position.set(i * 0.145, 0.68, 0.06 - Math.abs(i) * 0.045);
    dread.rotation.z = -i * 0.16;
    body.add(dread);
  }

  // Rosto / focinho bege largo e nariz preto
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.24);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), muzzleMat);
  muzzle.scale.set(1.18, 0.72, 0.92);
  muzzle.position.set(0, -0.04, 0.14);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), blackMat);
  nose.scale.set(1.2, 0.85, 1.0);
  nose.position.set(0, 0.02, 0.33);
  head.add(nose);

  const grin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.03), blackMat);
  grin.position.set(0, -0.085, 0.31);
  head.add(grin);

  // Olhos enormes estrábicos/wall-eyed característicos
  for (const sx of [-1, 1]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), creamMat);
    sclera.position.set(sx * 0.115, 0.135, 0.16);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), blackMat);
    pupil.position.set(sx * 0.145, 0.135, 0.25); // olhando bem para fora!
    head.add(sclera, pupil);
  }
  body.add(head);

  // Braços curtos com luvas brancas enormes e espinhos de knuckle
  const arms: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(sx * 0.52, 0.56, 0.1);
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), creamMat);
    glove.scale.set(1.05, 0.92, 1.12);
    arm.add(glove);
    for (const sp of [-0.07, 0.07]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.095, 6), creamMat);
      spike.position.set(sp, 0.05, 0.16);
      spike.rotation.x = Math.PI / 2;
      arm.add(spike);
    }
    body.add(arm);
    arms.push(arm);
  }

  // Perninhas curtas e tênis amarelo/vermelho/verde
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.2, 8), redMat);
    leg.position.set(sx * 0.2, 0.16, 0);
    body.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.3), redMat);
    shoe.position.set(sx * 0.2, 0.06, 0.06);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.04, 0.22), yellowMat);
    stripe.position.set(sx * 0.2, 0.06, 0.06);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.032, 0.32), greenMat);
    sole.position.set(sx * 0.2, 0.016, 0.06);
    body.add(shoe, stripe, sole);
  }

  group.visible = false;
  return {
    group,
    body,
    head,
    updateAnim: (elapsed: number, activePhase: number) => {
      const bounce = Math.abs(Math.sin(elapsed * 7.5)) * 0.09 * (0.5 + activePhase * 0.5);
      body.position.y = bounce;
      body.rotation.z = Math.sin(elapsed * 3.8) * 0.08;
      arms[0].rotation.x = -0.35 + Math.sin(elapsed * 9) * 0.3;
      arms[1].rotation.x = -0.35 - Math.sin(elapsed * 9) * 0.3;
    },
    dispose: () => disposeTree(group),
  };
}

/**
 * 8. GATOLA DA CARTOLA — Modelo 3D fiel à foto oficial:
 * pelagem preta fosca, barriga oval branca, luvas brancas volumosas, laço vermelho grande,
 * cauda com ponta branca, rosto branco com sorriso sinistro e cartola listrada vermelha e branca inclinada.
 */
function buildGatolaCartola(): SecretModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const blackFur = new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.94, metalness: 0.02 });
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xf1f0ea, roughness: 0.9, metalness: 0.0 });
  const faceSkin = new THREE.MeshStandardMaterial({ color: 0xf4eee9, roughness: 0.62, metalness: 0.0 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.56, metalness: 0.04 });
  const bowRed = new THREE.MeshStandardMaterial({ color: 0xd91e24, roughness: 0.52, metalness: 0.05 });
  const hatRed = new THREE.MeshStandardMaterial({ color: 0xcc1f26, roughness: 0.6, metalness: 0.04 });
  const hatWhite = new THREE.MeshStandardMaterial({ color: 0xf5f2eb, roughness: 0.66, metalness: 0.02 });
  const darkInk = new THREE.MeshStandardMaterial({ color: 0x0a0a0d, roughness: 0.45 });
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff5e6,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const lipRed = new THREE.MeshStandardMaterial({ color: 0x6b1018, roughness: 0.5 });

  // Patas felpudas e pernas apoiadas em y = 0
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.66, 12), blackFur);
    leg.position.set(sx * 0.165, 0.39, 0);
    leg.castShadow = true;
    body.add(leg);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.032, 8, 12), blackFur);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(sx * 0.165, 0.16, 0.02);
    body.add(cuff);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10), blackFur);
    paw.scale.set(0.95, 0.58, 1.38);
    paw.position.set(sx * 0.165, 0.075, 0.085);
    paw.castShadow = true;
    body.add(paw);
  }

  // Tronco preto com barriga oval branca fiel à foto
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.285, 0.58, 10, 16), blackFur);
  torso.scale.set(1.06, 1.0, 0.86);
  torso.position.set(0, 1.03, 0);
  torso.castShadow = true;
  body.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.265, 18, 16), whiteFur);
  belly.scale.set(0.82, 1.48, 0.42);
  belly.position.set(0, 1.01, 0.185);
  body.add(belly);

  // Tufo superior de pelagem branca no peito
  const chestTuft = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 8), whiteFur);
  chestTuft.rotation.x = Math.PI;
  chestTuft.position.set(0, 1.34, 0.21);
  body.add(chestTuft);

  // Cauda curva preta com ponta branca felpuda
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.72, -0.18),
    new THREE.Vector3(0.28, 0.62, -0.4),
    new THREE.Vector3(0.56, 0.68, -0.26),
    new THREE.Vector3(0.72, 0.86, -0.05),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.068, 8, false), blackFur);
  tailMesh.castShadow = true;
  body.add(tailMesh);

  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), whiteFur);
  tailTip.scale.set(1.25, 0.9, 0.9);
  tailTip.position.set(0.73, 0.87, -0.04);
  body.add(tailTip);

  // Braços longos com luvas brancas grandes
  const arms: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(sx * 0.34, 1.34, 0.02);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.42, 10), blackFur);
    upperArm.position.set(sx * 0.04, -0.2, 0.02);
    upperArm.rotation.z = sx * 0.18;
    upperArm.castShadow = true;
    arm.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.08, 0.26, 10), blackFur);
    forearm.position.set(sx * 0.08, -0.44, 0.08);
    forearm.rotation.x = -0.35;
    arm.add(forearm);

    const gloveCuff = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.028, 8, 12), gloveMat);
    gloveCuff.rotation.x = Math.PI / 2 - 0.3;
    gloveCuff.position.set(sx * 0.08, -0.54, 0.11);
    arm.add(gloveCuff);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), gloveMat);
    palm.scale.set(0.95, 1.15, 0.72);
    palm.position.set(sx * 0.08, -0.64, 0.14);
    palm.castShadow = true;
    arm.add(palm);

    for (let f = -1.2; f <= 1.2; f += 0.8) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.065, 4, 6), gloveMat);
      finger.position.set(sx * 0.08 + f * 0.032, -0.74, 0.155);
      finger.rotation.x = 0.22;
      arm.add(finger);
    }

    body.add(arm);
    arms.push(arm);
  }

  // Laço vermelho grande característico no pescoço
  const bow = new THREE.Group();
  bow.position.set(0, 1.38, 0.24);
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), bowRed);
  bowKnot.scale.set(1.15, 0.9, 0.85);
  bow.add(bowKnot);
  for (const sx of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.23, 10), bowRed);
    loop.rotation.z = sx * (Math.PI / 2 - 0.14);
    loop.scale.set(0.75, 1, 0.55);
    loop.position.set(sx * 0.125, 0.02, 0.01);
    bow.add(loop);

    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.22, 0.024), bowRed);
    ribbon.position.set(sx * 0.08, -0.11, 0.015);
    ribbon.rotation.z = sx * 0.34;
    bow.add(ribbon);
  }
  body.add(bow);

  // Cabeça branca felpuda com sorriso sinistro
  const head = new THREE.Group();
  head.position.set(0, 1.62, 0.04);

  const craniumBack = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), blackFur);
  craniumBack.scale.set(1.06, 1.05, 0.96);
  craniumBack.position.set(0, 0.03, -0.02);
  head.add(craniumBack);

  const cheekRuff = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 14), whiteFur);
  cheekRuff.scale.set(1.22, 0.92, 0.72);
  cheekRuff.position.set(0, -0.01, 0.065);
  head.add(cheekRuff);

  const faceOval = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), faceSkin);
  faceOval.scale.set(0.95, 1.1, 0.65);
  faceOval.position.set(0, 0.01, 0.165);
  head.add(faceOval);

  // Orelhas laterais felpudas
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 8), blackFur);
    ear.position.set(sx * 0.22, 0.16, -0.02);
    ear.rotation.z = -sx * 0.92;
    ear.rotation.x = 0.12;
    head.add(ear);

    const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 6), whiteFur);
    earInner.position.set(sx * 0.2, 0.145, 0.045);
    earInner.rotation.z = -sx * 0.92;
    head.add(earInner);
  }

  // Olhos arregalados sinistros com olheiras escuras
  for (const sx of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), darkInk);
    socket.scale.set(1.12, 0.96, 0.35);
    socket.position.set(sx * 0.062, 0.058, 0.255);
    head.add(socket);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), scleraMat);
    eye.position.set(sx * 0.062, 0.058, 0.264);
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), darkInk);
    pupil.position.set(sx * 0.062, 0.058, 0.296);
    head.add(pupil);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.02), darkInk);
    brow.position.set(sx * 0.065, 0.112, 0.265);
    brow.rotation.z = sx * 0.24;
    head.add(brow);
  }

  // Narizinho preto de gato
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), darkInk);
  nose.scale.set(1.3, 0.85, 0.9);
  nose.position.set(0, 0.002, 0.278);
  head.add(nose);

  // Sorriso largo sinistro com dentes aparentes
  const smileBacking = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.026, 8, 18, Math.PI), lipRed);
  smileBacking.rotation.z = Math.PI;
  smileBacking.scale.set(1.08, 0.58, 0.5);
  smileBacking.position.set(0, -0.052, 0.252);
  head.add(smileBacking);

  for (let i = -3; i <= 3; i++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.026, 0.014), scleraMat);
    const angle = (i / 4) * 0.9;
    tooth.position.set(Math.sin(angle) * 0.078, -0.076 + Math.abs(i) * 0.005, 0.268);
    head.add(tooth);
  }

  // Bigodes finos escuros
  for (const sx of [-1, 1]) {
    for (const wy of [-0.015, 0.005]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.11, 4), darkInk);
      w.rotation.z = Math.PI / 2 + sx * (wy > 0 ? 0.12 : -0.14);
      w.position.set(sx * 0.105, wy - 0.01, 0.262);
      head.add(w);
    }
  }

  // Cartola alta listrada vermelha e branca levemente inclinada
  const hat = new THREE.Group();
  hat.position.set(-0.045, 0.21, 0.01);
  hat.rotation.z = 0.22;
  hat.rotation.x = -0.06;

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.04, 24), hatWhite);
  brim.scale.set(1, 1, 1.05);
  brim.castShadow = true;
  hat.add(brim);

  const bands = 5;
  const bandH = 0.105;
  for (let i = 0; i < bands; i++) {
    const rBot = 0.18 + i * 0.01;
    const rTop = 0.18 + (i + 1) * 0.01;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, bandH, 24),
      i % 2 === 0 ? hatRed : hatWhite
    );
    band.position.y = 0.02 + bandH * 0.5 + i * bandH;
    band.castShadow = true;
    hat.add(band);
  }
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.23, 0.03, 24), hatRed);
  hatTop.position.y = 0.02 + bands * bandH;
  hat.add(hatTop);

  head.add(hat);
  body.add(head);

  group.visible = false;
  return {
    group,
    body,
    head,
    extra: hat,
    tail: tailMesh,
    updateAnim: (elapsed: number, activePhase: number) => {
      const sway = Math.sin(elapsed * (2.6 + activePhase * 3.8));
      body.position.y = Math.abs(Math.sin(elapsed * (3.4 + activePhase * 4.2))) * (0.04 + activePhase * 0.06);
      body.rotation.z = sway * (0.04 + activePhase * 0.06);
      head.rotation.z = -sway * (0.06 + activePhase * 0.08);
      head.rotation.y = Math.sin(elapsed * 2.1) * 0.18;
      hat.rotation.z = 0.22 + Math.sin(elapsed * 4.2) * (0.035 + activePhase * 0.04);
      arms[0].rotation.x = -0.25 + Math.sin(elapsed * (4.0 + activePhase * 4)) * (0.2 + activePhase * 0.35);
      arms[1].rotation.x = -0.25 - Math.sin(elapsed * (4.0 + activePhase * 4)) * (0.2 + activePhase * 0.35);
      arms[0].rotation.z = 0.12 + activePhase * 0.35;
      arms[1].rotation.z = -0.12 - activePhase * 0.35;
    },
    dispose: () => disposeTree(group),
  };
}
