/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { GameTextureSet } from './textures';
import { CharacterId, ItemType, MateoAnimMode } from './types';

/**
 * Modelos 3D esculpidos com VOLUME, PROFUNDIDADE e MATERIAIS PBR REAIS
 * fiéis às 9 imagens oficiais de referência:
 * - ZERO planos 2D flutuando na frente dos rostos.
 * - ZERO MeshBasicMaterial brilhando no escuro em rostos.
 * - Todos os rostos recebem luz, sombra e neblina reais da cena.
 * - Pivôs apoiados exatamente na base central (y = 0).
 * - Mateo O. Algo é o ÚNICO personagem humanoide em pé sobre duas pernas.
 */

export interface CharacterModelHandle {
  group: THREE.Group;
  head?: THREE.Object3D;
  body?: THREE.Object3D;
  extra?: THREE.Object3D;
  armL?: THREE.Object3D;
  armR?: THREE.Object3D;
  forearmL?: THREE.Object3D;
  forearmR?: THREE.Object3D;
  legL?: THREE.Object3D;
  legR?: THREE.Object3D;
  eyelidL?: THREE.Object3D;
  eyelidR?: THREE.Object3D;
  helmetProp?: THREE.Object3D;
  earL?: THREE.Object3D;
  earR?: THREE.Object3D;
  jaw?: THREE.Object3D;
  eyeL?: THREE.Mesh;
  eyeR?: THREE.Mesh;
}

export function createCharacterModel(id: CharacterId, tex: GameTextureSet): CharacterModelHandle {
  switch (id) {
    case CharacterId.OIIAIOIIIAI:
      return buildOiiaCat(tex);
    case CharacterId.SMURF_CAT:
      return buildSmurfCat(tex);
    case CharacterId.MEOWL:
      return buildMeowl(tex);
    case CharacterId.SKIBIDI_TOILET:
      return buildSkibidiToilet(tex);
    case CharacterId.GEGAGEDIGEDAGEDAGO:
      return buildGegagediNugget(tex);
    case CharacterId.LIXEIRA_FREDDY:
      return buildFreddyTrash(tex);
    case CharacterId.GRIMACE:
      return buildGrimace(tex);
    case CharacterId.STRAWBERRY_ELEPHANT:
      return buildStrawberryElephant(tex);
    case CharacterId.MATEO_O_ALGO:
      return buildMateoOAlgo(tex);
  }
}

/** Auxiliar para bigodes finos felinos em 3D. */
function addWhiskers(parent: THREE.Object3D, y: number, z: number, span = 0.08, len = 0.14): void {
  const wMat = new THREE.MeshStandardMaterial({ color: 0xe7e2db, roughness: 0.7 });
  for (const sx of [-1, 1]) {
    for (const ang of [-0.14, 0, 0.14]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0012, len, 4), wMat);
      w.position.set(sx * (span + len * 0.42), y + ang * 0.09, z);
      w.rotation.z = Math.PI / 2 - sx * ang;
      w.rotation.y = sx * -0.18;
      parent.add(w);
    }
  }
}

/** 1. OIIAIOIIIAI — Gato rajado gordinho de pernas curtas, patas brancas e rosto 3D completo. */
function buildOiiaCat(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  const tabbyMat = new THREE.MeshStandardMaterial({
    map: tex.tabbyFur,
    bumpMap: tex.tabbyFurBump,
    bumpScale: 0.015,
    roughness: 0.88,
  });
  const darkStripeMat = new THREE.MeshStandardMaterial({ color: 0x302925, roughness: 0.92 });
  const whiteFur = new THREE.MeshStandardMaterial({ map: tex.whiteFluff, roughness: 0.88 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0x9b7974, roughness: 0.85 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xb9827b, roughness: 0.55 });
  const eyeDark = new THREE.MeshPhysicalMaterial({ color: 0x0e0f14, roughness: 0.08, clearcoat: 1.0 });
  const eyeSpec = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.65 });
  const eyeIris = new THREE.MeshStandardMaterial({ color: 0x6b5b44, roughness: 0.25 });

  // Tronco gordinho munchkin curvado (LatheGeometry horizontal)
  const torsoGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.0, -0.35),
    new THREE.Vector2(0.18, -0.31),
    new THREE.Vector2(0.245, -0.15),
    new THREE.Vector2(0.255, 0.04),
    new THREE.Vector2(0.23, 0.22),
    new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.0, 0.37),
  ], 20);
  torsoGeo.rotateX(Math.PI / 2);
  const torso = new THREE.Mesh(torsoGeo, tabbyMat);
  torso.scale.set(1.08, 0.96, 1.0);
  torso.position.set(0, 0.32, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  // Arco das costas rajadas escuras + barriga clara fofa
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), darkStripeMat);
  hump.scale.set(0.98, 0.84, 1.18);
  hump.position.set(0, 0.43, -0.12);
  body.add(hump);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), whiteFur);
  belly.scale.set(1.0, 0.72, 1.2);
  belly.position.set(0, 0.24, 0.12);
  body.add(belly);

  // 4 patinhas curtas munchkin com dedos brancos esculpidos
  for (const [x, z] of [[-0.125, 0.21], [0.125, 0.21], [-0.125, -0.2], [0.125, -0.2]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.21, 12), tabbyMat);
    leg.position.set(x, 0.135, z);
    leg.castShadow = true;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), whiteFur);
    paw.scale.set(1.02, 0.58, 1.28);
    paw.position.set(x, 0.036, z + 0.025);
    body.add(leg, paw);
    for (const tx of [-0.028, 0, 0.028]) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), whiteFur);
      toe.position.set(x + tx, 0.024, z + 0.088);
      body.add(toe);
    }
  }

  // Cauda curvada listrada
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.31, -0.32),
    new THREE.Vector3(0.04, 0.42, -0.45),
    new THREE.Vector3(0.06, 0.56, -0.48),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.044, 8, false), darkStripeMat);
  body.add(tail);

  // Cabeça felina 3D completa com bochechas rechonchudas, focinho branco e olhos brilhantes
  const head = new THREE.Group();
  head.position.set(0, 0.5, 0.27);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.215, 18, 16), tabbyMat);
  skull.scale.set(1.16, 0.94, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // Marcação 'M' na testa (clássica de gato tabby!)
  for (const [mx, rot] of [[-0.045, 0.2], [0, 0], [0.045, -0.2]]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.085, 0.04), darkStripeMat);
    stripe.position.set(mx, 0.115, 0.158);
    stripe.rotation.z = rot;
    head.add(stripe);
  }

  // Bochechas fofas + focinho/queixo branco
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), tabbyMat);
    cheek.scale.set(1.15, 0.8, 0.8);
    cheek.position.set(sx * 0.115, -0.04, 0.11);
    head.add(cheek);

    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), whiteFur);
    puff.scale.set(1.05, 0.85, 0.9);
    puff.position.set(sx * 0.042, -0.058, 0.185);
    head.add(puff);
  }
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), whiteFur);
  chin.scale.set(1.3, 0.65, 0.68);
  chin.position.set(0, -0.095, 0.155);
  head.add(chin);

  // Nariz triangular rosa-escurinho
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.024, 3), noseMat);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = Math.PI;
  nose.position.set(0, -0.028, 0.228);
  head.add(nose);

  // Olhos grandes arredondados com íris âmbar sutil + pupila dilatada + brilho duplo
  for (const sx of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 6, 14), darkStripeMat);
    rim.position.set(sx * 0.082, 0.026, 0.182);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 10), eyeIris);
    iris.position.set(sx * 0.082, 0.026, 0.172);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), eyeDark);
    pupil.position.set(sx * 0.082, 0.026, 0.188);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), eyeSpec);
    gl.position.set(sx * 0.072, 0.042, 0.221);
    head.add(rim, iris, pupil, gl);
  }

  // Orelhas triangulares arredondadas esculpidas com interior rosado
  const earShape = new THREE.Shape();
  earShape.moveTo(-0.072, 0);
  earShape.quadraticCurveTo(0, 0.17, 0.072, 0);
  earShape.closePath();
  const earGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.01,
    bevelSegments: 2,
  });
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, tabbyMat);
    ear.position.set(sx * 0.125, 0.145, -0.02);
    ear.rotation.z = sx * -0.22;
    ear.rotation.y = sx * 0.18;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.095, 6), innerEarMat);
    inner.position.set(sx * 0.125, 0.195, 0.018);
    inner.rotation.z = sx * -0.22;
    head.add(ear, inner);
  }

  addWhiskers(head, -0.055, 0.195, 0.058, 0.13);

  body.add(head);
  g.add(body);
  g.scale.setScalar(1.1);
  return { group: g, body, head };
}

/** 2. Smurf Cat — Gato azul bípede 3D, calça branca fofa, chapéu cogumelo com lamelas e cajado com cristal. */
function buildSmurfCat(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  const blueMat = new THREE.MeshStandardMaterial({ map: tex.blueFur, roughness: 0.82 });
  const lightBlue = new THREE.MeshStandardMaterial({ color: 0x7cb8e8, roughness: 0.84 });
  const whiteMat = new THREE.MeshStandardMaterial({ map: tex.whiteFluff, roughness: 0.88 });
  const capMat = new THREE.MeshStandardMaterial({ map: tex.mushroomCap, roughness: 0.88 });
  const gillMat = new THREE.MeshStandardMaterial({ map: tex.mushroomGills, roughness: 0.94, side: THREE.DoubleSide });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b3423, roughness: 0.88 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x26486e, roughness: 0.4 });
  const eyeDark = new THREE.MeshPhysicalMaterial({ color: 0x0a0d12, roughness: 0.08, clearcoat: 1.0 });
  const eyeSpec = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.7 });
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2ecff,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.05,
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.9,
  });

  // Calça branca fofa com barra franzida + cintura
  const pants = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.18),
    new THREE.Vector2(0.145, 0.2),
    new THREE.Vector2(0.16, 0.31),
    new THREE.Vector2(0.145, 0.36),
    new THREE.Vector2(0.0, 0.37),
  ], 16), whiteMat);
  pants.castShadow = true;
  const waistband = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.026, 8, 18), whiteMat);
  waistband.rotation.x = Math.PI / 2;
  waistband.position.y = 0.355;
  body.add(pants, waistband);

  // Pernas brancas fofas em passo de caminhada
  for (const [sx, zOff, tilt] of [[-0.08, 0.055, -0.14], [0.08, -0.055, 0.16]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.18, 12), whiteMat);
    leg.position.set(sx, 0.12, zOff);
    leg.rotation.x = tilt;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 10), whiteMat);
    foot.scale.set(0.95, 0.54, 1.56);
    foot.position.set(sx, 0.04, zOff + 0.055);
    body.add(leg, foot);
  }

  // Torso azul esguio com peito/ombros definidos e faixa de couro diagonal
  const torso = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.34),
    new THREE.Vector2(0.14, 0.37),
    new THREE.Vector2(0.13, 0.49),
    new THREE.Vector2(0.105, 0.59),
    new THREE.Vector2(0.0, 0.62),
  ], 16), blueMat);
  torso.castShadow = true;
  body.add(torso);

  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.013, 6, 20), woodMat);
  strap.position.set(0, 0.49, 0);
  strap.rotation.set(0.45, 0.55, 0.85);
  body.add(strap);

  // Braços articulados com mãos/dedos azuis
  const makeArm = (sx: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(sx * 0.125, 0.55, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.18, 6, 8), blueMat);
    upper.position.set(sx * 0.06, -0.075, 0.025);
    upper.rotation.z = sx * 0.58;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), blueMat);
    hand.position.set(sx * 0.13, -0.16, 0.05);
    for (const fa of [-0.4, 0, 0.4]) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.032, 4, 6), blueMat);
      f.position.set(sx * (0.145 + Math.abs(fa) * 0.01), -0.19, 0.055 + fa * 0.04);
      f.rotation.z = sx * 0.3;
      arm.add(f);
    }
    arm.add(upper, hand);
    return arm;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  body.add(armL, armR);

  // Cabeça felina azul esculpida em 3D (SEM plano flutuante!)
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.02);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.195, 18, 16), blueMat);
  skull.scale.set(1.12, 0.9, 1.0);
  skull.castShadow = true;
  head.add(skull);

  // Focinho azul claro proeminente + nariz escuro + olhos pretos grandes expressivos
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), lightBlue);
  muzzle.scale.set(1.22, 0.72, 1.05);
  muzzle.position.set(0, -0.045, 0.155);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.025, 3), noseMat);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = Math.PI;
  nose.position.set(0, -0.022, 0.232);
  head.add(nose);

  for (const sx of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), noseMat);
    socket.scale.set(1.12, 0.95, 0.55);
    socket.position.set(sx * 0.078, 0.028, 0.158);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), eyeDark);
    eye.position.set(sx * 0.078, 0.028, 0.168);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), eyeSpec);
    gl.position.set(sx * 0.068, 0.042, 0.204);
    head.add(socket, eye, gl);
  }
  addWhiskers(head, -0.05, 0.19, 0.055, 0.1);

  // Chapéu de cogumelo branco orgânico (LatheGeometry) com lamelas marrons embaixo
  const capProfile = [
    new THREE.Vector2(0.0, 0.44),
    new THREE.Vector2(0.08, 0.42),
    new THREE.Vector2(0.19, 0.28),
    new THREE.Vector2(0.32, 0.14),
    new THREE.Vector2(0.365, 0.05),
    new THREE.Vector2(0.28, 0.015),
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capProfile, 24), capMat);
  cap.position.set(0, 0.075, -0.01);
  cap.rotation.x = -0.14;
  cap.castShadow = true;
  const gills = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), gillMat);
  gills.rotation.x = Math.PI / 2 - 0.14;
  gills.position.set(0, 0.1, -0.01);
  head.add(cap, gills);

  // Cajado de madeira diagonal com corda e cristal diamante luminoso balançando!
  const stickCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 0.37, 0.12),
    new THREE.Vector3(0.08, 0.56, -0.08),
    new THREE.Vector3(0.36, 0.74, -0.26),
  ]);
  const stick = new THREE.Mesh(new THREE.TubeGeometry(stickCurve, 12, 0.014, 6, false), woodMat);
  body.add(stick);

  const crystalGroup = new THREE.Group();
  crystalGroup.position.set(0.36, 0.7, -0.26);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.13, 6), woodMat);
  cord.position.y = -0.065;
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), crystalMat);
  diamond.scale.set(0.76, 1.38, 0.76);
  diamond.position.y = -0.2;
  crystalGroup.add(cord, diamond);
  body.add(crystalGroup);

  body.add(head);
  g.add(body);
  g.scale.setScalar(1.06);
  return { group: g, body, head, armL, armR, extra: crystalGroup };
}

/** 3. Meowl — Gato com corpo de coruja, asas de penas marrons em camadas e SEM bico de coruja! */
function buildMeowl(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  const bellyMat = new THREE.MeshStandardMaterial({ map: tex.owlBelly, roughness: 0.92 });
  const featherMat = new THREE.MeshStandardMaterial({ map: tex.owlFeathers, roughness: 0.86 });
  const tabbyMat = new THREE.MeshStandardMaterial({
    map: tex.tabbyFur,
    bumpMap: tex.tabbyFurBump,
    bumpScale: 0.014,
    roughness: 0.86,
  });
  const whiteFur = new THREE.MeshStandardMaterial({ map: tex.whiteFluff, roughness: 0.88 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xb08680, roughness: 0.85 });
  const nosePink = new THREE.MeshStandardMaterial({ color: 0xd9949a, roughness: 0.52 });
  const eyeAmber = new THREE.MeshStandardMaterial({ color: 0xc29a50, roughness: 0.25 });
  const eyeDark = new THREE.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: 0.06, clearcoat: 1.0 });
  const eyeSpec = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.7 });

  // Corpo oval de coruja branca fofa (LatheGeometry)
  const owlBodyGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.05),
    new THREE.Vector2(0.18, 0.12),
    new THREE.Vector2(0.28, 0.34),
    new THREE.Vector2(0.32, 0.62),
    new THREE.Vector2(0.27, 0.87),
    new THREE.Vector2(0.18, 0.99),
    new THREE.Vector2(0.0, 1.02),
  ], 20);
  const torso = new THREE.Mesh(owlBodyGeo, bellyMat);
  torso.scale.set(1.0, 1.0, 0.9);
  torso.castShadow = true;
  body.add(torso);

  // Colarinho de penas no peito/ombros para integrar corpo de coruja e cabeça de gato
  const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 8, 16), whiteFur);
  ruff.rotation.x = Math.PI / 2;
  ruff.position.set(0, 0.92, 0.02);
  body.add(ruff);

  // Asas esculpidas em camadas (3 fileiras de penas sobrepostas!)
  const makeWing = (sx: -1 | 1) => {
    const wg = new THREE.Group();
    wg.position.set(sx * 0.26, 0.72, -0.02);
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.2);
    wingShape.quadraticCurveTo(sx * 0.16, 0.14, sx * 0.14, -0.22);
    wingShape.quadraticCurveTo(sx * 0.08, -0.48, sx * -0.02, -0.58);
    wingShape.quadraticCurveTo(sx * -0.08, -0.2, 0, 0.2);
    const base = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wingShape, { depth: 0.075, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 2 }),
      featherMat
    );
    base.rotation.y = sx * -0.22;
    base.castShadow = true;
    wg.add(base);
    // Pontas de penas primárias
    for (let i = 0; i < 4; i++) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 6), featherMat);
      tip.position.set(sx * (0.04 + i * 0.015), -0.44 - i * 0.04, -0.02 + i * 0.025);
      tip.rotation.z = Math.PI + sx * 0.12;
      wg.add(tip);
    }
    return wg;
  };
  const armL = makeWing(-1);
  const armR = makeWing(1);
  body.add(armL, armR);

  // Cauda curta de penas marrons atrás
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.06), featherMat);
  tail.position.set(0, 0.2, -0.26);
  tail.rotation.x = 0.28;
  body.add(tail);

  // Patinhas brancas pequenas na frente (como na referência)
  for (const sx of [-0.085, 0.085]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.12, 10), whiteFur);
    leg.position.set(sx, 0.09, 0.06);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), whiteFur);
    foot.scale.set(0.88, 0.52, 1.48);
    foot.position.set(sx, 0.038, 0.095);
    body.add(leg, foot);
  }

  // Cabeça grande e expressiva de gato rajado+branco (SEM bico de coruja!)
  const head = new THREE.Group();
  head.position.set(0, 1.09, 0.04);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.275, 20, 16), tabbyMat);
  skull.scale.set(1.06, 0.96, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Mancha facial branca em "V" invertido (fiel ao Meowl da foto!)
  const blaze = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), whiteFur);
  blaze.scale.set(0.95, 0.82, 0.65);
  blaze.position.set(0, -0.055, 0.175);
  head.add(blaze);
  const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), whiteFur);
  bridge.scale.set(0.72, 1.45, 0.55);
  bridge.position.set(0, 0.06, 0.215);
  head.add(bridge);

  // Narizinho rosa de gato + bigodes
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.025, 3), nosePink);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = Math.PI;
  nose.position.set(0, -0.03, 0.276);
  head.add(nose);
  addWhiskers(head, -0.06, 0.24, 0.065, 0.13);

  // Olhos GIGANTES pretos de gato fofo/inquietante com fino anel âmbar
  let eyeL: THREE.Mesh | undefined;
  let eyeR: THREE.Mesh | undefined;
  for (const sx of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), eyeAmber);
    rim.position.set(sx * 0.115, 0.045, 0.192);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), eyeDark);
    pupil.position.set(sx * 0.115, 0.045, 0.205);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), eyeSpec);
    gl.position.set(sx * 0.102, 0.068, 0.258);
    head.add(rim, pupil, gl);
    if (sx === -1) eyeL = rim;
    else eyeR = rim;
  }

  // Orelhas pontudas felinas com interior rosado
  const earShape = new THREE.Shape();
  earShape.moveTo(-0.088, 0);
  earShape.quadraticCurveTo(0, 0.23, 0.088, 0);
  earShape.closePath();
  const earGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.01,
    bevelSegments: 2,
  });
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, tabbyMat);
    ear.position.set(sx * 0.155, 0.175, -0.02);
    ear.rotation.z = sx * -0.22;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.115, 6), innerEarMat);
    inner.position.set(sx * 0.155, 0.24, 0.02);
    inner.rotation.z = sx * -0.22;
    head.add(ear, inner);
  }

  body.add(head);
  g.add(body);
  return { group: g, body, head, armL, armR, eyeL, eyeR };
}

/** 4. Skibidi Toilet — Privada de porcelana detalhada + tampa oval parafusada + cabeça humana 3D esculpida. */
function buildSkibidiToilet(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const porcelain = new THREE.MeshPhysicalMaterial({
    map: tex.porcelainDirty,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xa1aab5, roughness: 0.22, metalness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc2926e, roughness: 0.64 });
  const headWrapMat = new THREE.MeshStandardMaterial({ map: tex.skibidiHeadWrap, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x211813, roughness: 0.94 });
  const darkWater = new THREE.MeshStandardMaterial({ color: 0x162230, roughness: 0.08, metalness: 0.25 });
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xe6dec2, roughness: 0.35 });
  const mouthDark = new THREE.MeshStandardMaterial({ color: 0x1a0808, roughness: 0.95 });

  // Pedestal + bacia curva em porcelana
  const bowl = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.22, 0.28),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.41, 0.56),
    new THREE.Vector2(0.43, 0.68),
    new THREE.Vector2(0.33, 0.7),
    new THREE.Vector2(0.29, 0.55),
    new THREE.Vector2(0.0, 0.52),
  ], 22), porcelain);
  bowl.position.set(0, 0, 0.08);
  bowl.castShadow = true;
  g.add(bowl);

  const water = new THREE.Mesh(new THREE.CircleGeometry(0.29, 18), darkWater);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.57, 0.08);
  g.add(water);

  const seat = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.056, 8, 24), porcelain);
  seat.rotation.x = Math.PI / 2;
  seat.scale.set(0.95, 1.08, 1);
  seat.position.set(0, 0.71, 0.09);
  g.add(seat);

  // Caixa acoplada + tampa + botão descarga cromado
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.74, 0.32), porcelain);
  tank.position.set(0, 0.9, -0.34);
  tank.castShadow = true;
  const tankCap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.38), porcelain);
  tankCap.position.set(0, 1.29, -0.34);
  const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), boltMat);
  flushBtn.position.set(0, 1.35, -0.34);
  g.add(tank, tankCap, flushBtn);

  // Tampa oval levantada com 4 parafusos metálicos salientes
  const lidShape = new THREE.Shape();
  lidShape.absellipse(0, 0.38, 0.37, 0.49, 0, Math.PI * 2, false, 0);
  const lid = new THREE.Mesh(
    new THREE.ExtrudeGeometry(lidShape, { depth: 0.055, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }),
    porcelain
  );
  lid.position.set(0, 0.69, -0.2);
  lid.rotation.x = -0.05;
  g.add(lid);

  for (const [bx, by] of [[-0.22, 1.21], [0.22, 1.21], [-0.24, 0.87], [0.24, 0.87]]) {
    const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), boltMat);
    bolt.position.set(bx, by, -0.13);
    g.add(bolt);
  }

  // Pescoço e cabeça humana 3D esculpida saindo do vaso (UV-mapped na esfera + nariz/orelhas/dentes 3D!)
  const head = new THREE.Group();
  head.position.set(0, 0.96, 0.08);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.145, 0.42, 12), skinMat);
  neck.position.y = -0.22;
  head.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.248, 20, 16), headWrapMat);
  skull.scale.set(0.95, 1.12, 0.9);
  skull.rotation.y = -Math.PI / 2; // Alinha u=0.5 diretamente para +Z
  skull.position.y = 0.07;
  skull.castShadow = true;
  head.add(skull);

  // Orelhas laterais 3D
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    ear.scale.set(0.45, 1.25, 0.8);
    ear.position.set(sx * 0.215, 0.07, 0.0);
    head.add(ear);
  }

  // Nariz 3D pronunciado
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.09, 6), skinMat);
  nose.rotation.x = Math.PI * 0.35;
  nose.position.set(0, 0.07, 0.24);
  head.add(nose);

  // Sorriso macabro com profundidade e dentes
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.075, 0.06), mouthDark);
  mouth.position.set(0, -0.055, 0.2);
  const teethTop = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.024, 0.068), teethMat);
  teethTop.position.set(0, -0.032, 0.205);
  const teethBot = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.02, 0.068), teethMat);
  teethBot.position.set(0, -0.076, 0.205);
  head.add(mouth, teethTop, teethBot);

  // Cabelo escuro curto moldado
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.256, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.44),
    hairMat
  );
  hair.scale.set(0.92, 1.06, 0.98);
  hair.position.set(0, 0.13, -0.01);
  head.add(hair);

  g.add(head);
  return { group: g, head, extra: flushBtn };
}

/** 5. GEGAGEDIGEDAGEDAGO — Nugget dourado orgânico 3D com rosto Roblox embutido NA MALHA (SEM chapéu, SEM pernas!). */
function buildGegagediNugget(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  const crustMat = new THREE.MeshStandardMaterial({
    map: tex.nuggetCrust,
    bumpMap: tex.nuggetBump,
    bumpScale: 0.032,
    roughness: 0.92,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex.nuggetFaceWrap,
    bumpMap: tex.nuggetBump,
    bumpScale: 0.022,
    roughness: 0.88,
  });

  // Silhueta vertical irregular de chicken nugget frito
  const profile = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.28, 0.08),
    new THREE.Vector2(0.37, 0.28),
    new THREE.Vector2(0.35, 0.56),
    new THREE.Vector2(0.39, 0.82),
    new THREE.Vector2(0.32, 1.08),
    new THREE.Vector2(0.18, 1.24),
    new THREE.Vector2(0.0, 1.28),
  ];
  const nugGeo = new THREE.LatheGeometry(profile, 22);
  const posAttr = nugGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const bump = 1 + Math.sin(y * 13 + x * 10) * 0.055 + Math.cos(z * 14 + y * 8) * 0.04;
    posAttr.setXYZ(i, x * bump, y, z * 0.62 * bump);
  }
  nugGeo.computeVertexNormals();
  const nuggetMesh = new THREE.Mesh(nugGeo, crustMat);
  nuggetMesh.castShadow = true;
  nuggetMesh.receiveShadow = true;
  body.add(nuggetMesh);

  // Calota curva frontal moldada sobre o nugget com o rosto Roblox "Man Face" em PBR real!
  const faceCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 18, 14, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.22, Math.PI * 0.52),
    faceMat
  );
  faceCap.scale.set(1.02, 1.38, 0.72);
  faceCap.rotation.y = -Math.PI / 2;
  faceCap.position.set(0, 0.68, 0.025);
  body.add(faceCap);

  g.add(body);
  return { group: g, body, head: faceCap };
}

/** 6. Lixeira Freddy Fazbear — Urso marrom sentado de plástico moldado com boca aberta REAL. */
function buildFreddyTrash(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  const brownPlastic = new THREE.MeshPhysicalMaterial({
    color: 0x6f482e,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.45,
    clearcoatRoughness: 0.32,
  });
  const tanSnout = new THREE.MeshPhysicalMaterial({ color: 0xd5b482, roughness: 0.36, clearcoat: 0.35 });
  const blackNose = new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: 0.2, clearcoat: 0.85 });
  const cavityDark = new THREE.MeshStandardMaterial({ color: 0x0e0907, roughness: 0.96 });
  const whiteEye = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.18 });
  const goldEmblem = new THREE.MeshStandardMaterial({ color: 0xd4a028, roughness: 0.25, metalness: 0.86 });
  const pawMat = new THREE.MeshStandardMaterial({ map: tex.freddyPawPad, roughness: 0.38 });
  const linerMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.45, metalness: 0.7 });

  const torso = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.58, 0.06),
    new THREE.Vector2(0.63, 0.32),
    new THREE.Vector2(0.55, 0.68),
    new THREE.Vector2(0.46, 0.94),
    new THREE.Vector2(0.36, 1.08),
    new THREE.Vector2(0.0, 1.14),
  ], 22), brownPlastic);
  torso.scale.set(1.04, 1.1, 0.92);
  torso.castShadow = true;
  body.add(torso);

  // Pernas gordas sentadas com solas em patinha esculpida
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.SphereGeometry(0.285, 16, 12), brownPlastic);
    leg.scale.set(0.95, 0.88, 1.26);
    leg.position.set(sx * 0.33, 0.23, 0.28);
    leg.castShadow = true;
    const sole = new THREE.Mesh(new THREE.CircleGeometry(0.215, 16), pawMat);
    sole.position.set(sx * 0.33, 0.23, 0.62);
    body.add(leg, sole);
  }

  // Pequeno emblema dourado no peito inferior entre as pernas
  const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 14), goldEmblem);
  emblem.rotation.x = Math.PI / 2;
  emblem.position.set(0, 0.26, 0.55);
  body.add(emblem);

  // Braços gordinhos com vincos de garra
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.SphereGeometry(0.225, 14, 12), brownPlastic);
    arm.scale.set(0.9, 0.85, 1.22);
    arm.position.set(sx * 0.44, 0.57, 0.22);
    body.add(arm);
    for (const c of [-0.06, 0, 0.06]) {
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.08, 0.06), cavityDark);
      groove.position.set(sx * 0.42 + c, 0.52, 0.47);
      body.add(groove);
    }
  }

  // Cabeça com cavidade profunda REAL da lixeira
  const head = new THREE.Group();
  head.position.set(0, 1.0, 0.04);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.425, 20, 16), brownPlastic);
  cranium.scale.set(1.06, 0.95, 0.96);
  cranium.castShadow = true;
  head.add(cranium);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.08, 16), brownPlastic);
    ear.rotation.x = Math.PI / 2;
    ear.position.set(sx * 0.34, 0.26, -0.06);
    head.add(ear);
  }

  // Focinho superior bege + mandíbula inferior + aro metálico interno do saco de lixo
  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.16, 0.39), tanSnout);
  upperJaw.position.set(0, 0.065, 0.36);
  const upperLip = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.295, 0.14, 16), tanSnout);
  upperLip.scale.set(1.0, 1.0, 0.66);
  upperLip.position.set(0, 0.065, 0.45);
  const lowerJaw = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.072, 10, 18, Math.PI), tanSnout);
  lowerJaw.rotation.z = Math.PI;
  lowerJaw.position.set(0, -0.085, 0.38);
  const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.27, 0.25), cavityDark);
  cavity.position.set(0, -0.085, 0.29);
  const liner = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 12), linerMat);
  liner.position.set(0, -0.09, 0.35);
  head.add(upperJaw, upperLip, lowerJaw, cavity, liner);

  // Narizão preto brilhante
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 12), blackNose);
  nose.scale.set(1.42, 0.72, 0.92);
  nose.position.set(0, 0.165, 0.49);
  head.add(nose);

  // Olhos sonolentos característicos
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.086, 12, 10), whiteEye);
    eye.position.set(sx * 0.105, 0.295, 0.295);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), blackNose);
    pupil.position.set(sx * 0.095, 0.31, 0.362);
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.094, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
      brownPlastic
    );
    eyelid.position.set(sx * 0.105, 0.305, 0.295);
    eyelid.rotation.x = -0.26;
    head.add(eye, pupil, eyelid);
  }

  body.add(head);
  g.add(body);
  return { group: g, body, head, extra: upperJaw };
}

/** 7. Grimace — Monstro roxo peludo em formato de pera/sino acenando (DISTINTO do Grimace Shake!). */
function buildGrimace(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  const plushMat = new THREE.MeshStandardMaterial({
    map: tex.purplePlush,
    bumpMap: tex.purplePlushBump,
    bumpScale: 0.024,
    roughness: 0.96,
  });
  const shoeSole = new THREE.MeshStandardMaterial({ color: 0x14111a, roughness: 0.72 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x100816, roughness: 0.45 });
  const tongueRed = new THREE.MeshStandardMaterial({ color: 0xc22238, roughness: 0.52 });

  // Silhueta peluda roxa clássica em gota/sino
  const torso = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.34),
    new THREE.Vector2(0.57, 0.38),
    new THREE.Vector2(0.65, 0.56),
    new THREE.Vector2(0.59, 0.92),
    new THREE.Vector2(0.46, 1.26),
    new THREE.Vector2(0.33, 1.58),
    new THREE.Vector2(0.18, 1.8),
    new THREE.Vector2(0.0, 1.87),
  ], 24), plushMat);
  torso.scale.set(1.02, 1.0, 0.88);
  torso.castShadow = true;
  body.add(torso);

  // Pernas curtas e grossas + pés grandes de sola escura
  for (const [sx, zOff, rotY] of [[-0.22, 0.02, 0.16], [0.22, 0.06, -0.25]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.178, 0.38, 14), plushMat);
    leg.position.set(sx, 0.22, zOff);
    leg.castShadow = true;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 10), plushMat);
    foot.scale.set(0.95, 0.55, 1.46);
    foot.position.set(sx, 0.08, zOff + 0.085);
    foot.rotation.y = rotY;
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.185, 0.04, 14), shoeSole);
    sole.scale.set(0.96, 1, 1.45);
    sole.position.set(sx, 0.02, zOff + 0.085);
    sole.rotation.y = rotY;
    body.add(leg, foot, sole);
  }

  // Braço esquerdo apoiado na barriga
  const armL = new THREE.Group();
  armL.position.set(-0.46, 1.06, 0.12);
  const aL = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.36, 8, 10), plushMat);
  aL.rotation.z = 1.15;
  aL.position.set(0.18, -0.06, 0.14);
  armL.add(aL);
  body.add(armL);

  // Braço direito levantado ACENANDO (com dedinhos arredondados!)
  const armR = new THREE.Group();
  armR.position.set(0.42, 1.18, 0.08);
  const aR = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.38, 8, 10), plushMat);
  aR.position.set(0.12, 0.22, 0.04);
  aR.rotation.z = -0.35;
  armR.add(aR);
  for (const fx of [-0.055, 0, 0.055]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), plushMat);
    f.position.set(0.2 + fx, 0.45, 0.06);
    armR.add(f);
  }
  body.add(armR);

  // Rosto esculpido 100% em 3D (sobrancelhas grossas, olhos grandes brancos, boca aberta com língua!)
  const head = new THREE.Group();
  head.position.set(0, 1.5, 0.295);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), eyeWhite);
    eye.scale.set(0.88, 1.18, 0.56);
    eye.position.set(sx * 0.096, 0.06, 0.065);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), blackMat);
    pupil.position.set(sx * 0.09, 0.05, 0.112);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.052, 0.055), blackMat);
    brow.position.set(sx * 0.098, 0.18, 0.072);
    brow.rotation.z = sx * -0.18;
    head.add(eye, pupil, brow);
  }

  // Borda superior/inferior roxa formando sorriso fofo e profundo
  const upperLip = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 16, Math.PI), plushMat);
  upperLip.position.set(0, -0.055, 0.068);
  upperLip.scale.set(1.15, 0.55, 1.0);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 10), blackMat);
  mouth.scale.set(1.22, 0.54, 0.4);
  mouth.position.set(0, -0.095, 0.055);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), tongueRed);
  tongue.scale.set(1.15, 0.46, 0.6);
  tongue.position.set(0, -0.125, 0.098);
  head.add(upperLip, mouth, tongue);

  body.add(head);
  g.add(body);
  return { group: g, body, head, armL, armR, extra: armR };
}

/** 8. Strawberry Elephant — Elefante vermelho brilhante com sementes, coroa de folhas verdes, presas e tromba curva. */
function buildStrawberryElephant(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  const skinMat = new THREE.MeshPhysicalMaterial({
    map: tex.strawberrySkin,
    bumpMap: tex.strawberryBump,
    bumpScale: 0.032,
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.68,
    clearcoatRoughness: 0.2,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b5d21, roughness: 0.68, side: THREE.DoubleSide });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4b682a, roughness: 0.8 });
  const tuskMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f5ef, roughness: 0.18, clearcoat: 0.55 });
  const eyeDark = new THREE.MeshPhysicalMaterial({ color: 0x160508, roughness: 0.12, clearcoat: 1.0 });
  const nailMat = new THREE.MeshStandardMaterial({ color: 0xd6b69d, roughness: 0.52 });

  const torsoGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.0, -0.8),
    new THREE.Vector2(0.46, -0.68),
    new THREE.Vector2(0.64, -0.32),
    new THREE.Vector2(0.7, 0.14),
    new THREE.Vector2(0.6, 0.56),
    new THREE.Vector2(0.34, 0.74),
    new THREE.Vector2(0.0, 0.78),
  ], 22);
  torsoGeo.rotateX(Math.PI / 2);
  const torso = new THREE.Mesh(torsoGeo, skinMat);
  torso.scale.set(0.95, 1.08, 1.15);
  torso.position.set(0, 1.1, -0.1);
  torso.castShadow = true;
  body.add(torso);

  // Rabo curto vermelho atrás
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, -0.92),
    new THREE.Vector3(0.03, 0.78, -1.04),
    new THREE.Vector3(0, 0.54, -1.02),
  ]);
  body.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.032, 6, false), skinMat));

  // 4 patas pesadas com unhas claras
  for (const [x, z] of [[-0.36, 0.42], [0.36, 0.42], [-0.34, -0.56], [0.34, -0.56]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.168, 0.8, 14), skinMat);
    leg.position.set(x, 0.43, z);
    leg.castShadow = true;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.205, 0.12, 14), skinMat);
    foot.position.set(x, 0.06, z + 0.02);
    body.add(leg, foot);
    for (const tx of [-0.095, 0, 0.095]) {
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), nailMat);
      nail.position.set(x + tx, 0.04, z + 0.185);
      body.add(nail);
    }
  }

  // Cabeça grande e alongada
  const head = new THREE.Group();
  head.position.set(0, 1.34, 0.64);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.47, 20, 16), skinMat);
  skull.scale.set(0.92, 1.12, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Colar de caule verde no pescoço
  const vine = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.034, 8, 22), stemMat);
  vine.position.set(0, 0.05, -0.14);
  vine.rotation.y = Math.PI / 12;
  head.add(vine);

  // Orelhas gigantes esculpidas (ExtrudeGeometry)
  const earShape = new THREE.Shape();
  earShape.moveTo(0, 0.36);
  earShape.quadraticCurveTo(0.5, 0.24, 0.36, -0.34);
  earShape.quadraticCurveTo(0.1, -0.46, 0, -0.2);
  earShape.closePath();
  const earGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-0.34, 0.14, -0.12);
  earL.rotation.y = Math.PI + 0.55;
  earL.castShadow = true;
  const earR = new THREE.Mesh(earGeo, skinMat);
  earR.position.set(0.34, 0.14, -0.12);
  earR.rotation.y = -0.55;
  earR.castShadow = true;
  head.add(earL, earR);

  // Tromba longa e expressiva
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.04, 0.35),
    new THREE.Vector3(0, -0.48, 0.52),
    new THREE.Vector3(0, -0.96, 0.54),
    new THREE.Vector3(0, -1.18, 0.38),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 20, 0.128, 12, false), skinMat);
  trunk.castShadow = true;
  head.add(trunk);

  // Presas de marfim curvas
  for (const sx of [-1, 1]) {
    const tuskCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.21, -0.22, 0.32),
      new THREE.Vector3(sx * 0.24, -0.42, 0.45),
      new THREE.Vector3(sx * 0.18, -0.58, 0.52),
    ]);
    head.add(new THREE.Mesh(new THREE.TubeGeometry(tuskCurve, 12, 0.044, 8, false), tuskMat));
  }

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), eyeDark);
    eye.position.set(sx * 0.26, 0.07, 0.35);
    head.add(eye);
  }

  // Coroa de 7 folhas verdes de morango no topo + talo central
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.15, 0.3, 0.02, 0.72);
  leafShape.quadraticCurveTo(-0.15, 0.3, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.03, bevelEnabled: false });
  const crown = new THREE.Group();
  crown.position.set(0, 0.46, 0.02);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const lf = new THREE.Mesh(leafGeo, leafMat);
    lf.rotation.y = a;
    lf.rotation.x = 1.18 + (i % 2 === 0 ? 0.12 : -0.14);
    crown.add(lf);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.078, 0.26, 10), stemMat);
  stem.position.y = 0.13;
  stem.rotation.z = 0.12;
  crown.add(stem);
  head.add(crown);

  body.add(head);
  g.add(body);
  return { group: g, body, head, extra: trunk, earL, earR };
}

/**
 * 9. Mateo O. Algo — ÚNICO personagem humanoide em pé sobre duas pernas!
 * Reformulação visual profunda honrando as DUAS referências oficiais:
 * - Identidade oficial: homem careca robusto, polo azul-marinho NASA (gola, botões,
 *   bordado NASA e patch da bandeira americana), calça cargo cáqui detalhada com bolsos,
 *   cinto tático, relógio preto no pulso esquerdo e botas de trilha com cadarços.
 * - Detalhe da referência espacial: capacete branco de astronauta com viseira dourada
 *   reflexiva (RoomEnvironment!) preso ao quadril direito + crachá NASA pendurado no peito.
 * - Anatomia 3D real: crânio modelado, sobrancelhas, pálpebras articuladas, olhos com
 *   íris e brilho, nariz esculpido, bochechas, orelhas, cavidade bucal com dentes e
 *   mandíbula articulada, além de mãos completas com 5 dedos esculpidos.
 */
function buildMateoOAlgo(tex: GameTextureSet): CharacterModelHandle {
  const g = new THREE.Group();
  const body = new THREE.Group();

  // Materiais PBR variados (roughness / metalness contrastados)
  const poloNavy = new THREE.MeshStandardMaterial({
    map: tex.poloFabric,
    roughness: 0.88,
    metalness: 0.04,
  });
  const poloCollar = new THREE.MeshStandardMaterial({
    map: tex.poloFabric,
    color: 0xcdd6e8,
    roughness: 0.92,
  });
  const cargoKhaki = new THREE.MeshStandardMaterial({
    map: tex.cargoFabric,
    roughness: 0.9,
  });
  const cargoDark = new THREE.MeshStandardMaterial({
    map: tex.cargoFabric,
    color: 0xb6b09c,
    roughness: 0.94,
  });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x1d1b18, roughness: 0.62, metalness: 0.15 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.88 });
  const bootBrown = new THREE.MeshStandardMaterial({ color: 0x4b3628, roughness: 0.72 });
  const bootTrim = new THREE.MeshStandardMaterial({ color: 0x29221e, roughness: 0.58 });
  const soleDark = new THREE.MeshStandardMaterial({ color: 0x151414, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ map: tex.mateoSkin, roughness: 0.62 });
  const headSkinMat = new THREE.MeshStandardMaterial({ map: tex.mateoHeadWrap, roughness: 0.6 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xa26058, roughness: 0.48 });
  const mouthDark = new THREE.MeshStandardMaterial({ color: 0x1c0b0b, roughness: 0.95 });
  const toothMat = new THREE.MeshStandardMaterial({ color: 0xede9df, roughness: 0.35 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ec, roughness: 0.22 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.18 });
  const watchBodyMat = new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.34, metalness: 0.72 });
  const watchDialMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    emissive: 0x0f2740,
    emissiveIntensity: 0.38,
    roughness: 0.16,
    metalness: 0.3,
  });
  const buttonMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.32, metalness: 0.15 });
  const suitWhite = new THREE.MeshStandardMaterial({ color: 0xeef1f5, roughness: 0.48, metalness: 0.08 });
  const ringMetal = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.32, metalness: 0.86 });
  const goldVisorMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0a835,
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  // === PERNAS ARTICULADAS (pivô no quadril y = 0.88) ===
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.165, 0.88, 0);

    // Coxa volumosa com leve dobra
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.132, 0.118, 0.44, 14),
      cargoKhaki
    );
    thigh.position.set(0, -0.22, 0.005);
    thigh.scale.set(1.02, 1.0, 1.08);
    thigh.castShadow = true;
    leg.add(thigh);

    // Bolso cargo lateral com aba bevelada e tira de velcro
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.21, 0.18), cargoDark);
    pocket.position.set(side * 0.112, -0.24, 0.02);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.055, 0.188), cargoKhaki);
    flap.position.set(side * 0.115, -0.145, 0.02);
    const velcro = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.026, 0.14), beltMat);
    velcro.position.set(side * 0.008, -0.35, 0.112);
    leg.add(pocket, flap, velcro);

    // Joelho reforçado + canela
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.112, 12, 10), cargoKhaki);
    knee.scale.set(1.0, 0.9, 1.08);
    knee.position.set(0, -0.44, 0.02);
    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.112, 0.098, 0.34, 14),
      cargoKhaki
    );
    calf.position.set(0, -0.61, 0);
    calf.castShadow = true;
    // Barra dobrada da calça sobre a bota
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.099, 0.02, 6, 14), cargoDark);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.75, 0.005);
    leg.add(knee, calf, cuff);

    // Bota de trilha detalhada (sola tratorada, biqueira, cano acolchoado, cadarços)
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.036, 0.33), soleDark);
    sole.position.set(0, -0.862, 0.055);
    const bootUpper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.095, 0.27), bootBrown);
    bootUpper.position.set(0, -0.805, 0.04);
    bootUpper.castShadow = true;
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 8), bootTrim);
    toeCap.scale.set(0.98, 0.65, 1.25);
    toeCap.position.set(0, -0.81, 0.145);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 0.065, 10), bootTrim);
    collar.position.set(0, -0.75, 0.01);
    leg.add(sole, bootUpper, toeCap, collar);
    for (const lz of [0.075, 0.105, 0.135]) {
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.012, 0.014), buckleMat);
      lace.position.set(0, -0.758, lz);
      leg.add(lace);
    }

    return leg;
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  body.add(legL, legR);

  // === QUADRIL + CINTO TÁTICO + FIVELA METÁLICA ===
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.275, 0.2, 18), cargoKhaki);
  pelvis.scale.set(1.08, 1.0, 0.72);
  pelvis.position.set(0, 0.89, 0);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.024, 8, 22), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.07, 0.74, 1.15);
  belt.position.set(0, 0.96, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.056, 0.028), buckleMat);
  buckle.position.set(0, 0.96, 0.21);
  body.add(pelvis, belt, buckle);

  // Passadores do cinto
  for (const bx of [-0.21, -0.09, 0.09, 0.21]) {
    const loop = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.068, 0.03), cargoDark);
    loop.position.set(bx, 0.96, Math.abs(bx) > 0.15 ? 0.145 : 0.195);
    body.add(loop);
  }

  // === CAPACETE ESPACIAL COM VISEIRA DOURADA REFLEXIVA (preso ao quadril direito) ===
  // Honra a referência clássica do astronauta mantendo as 2 mãos livres para as animações!
  const helmetProp = new THREE.Group();
  helmetProp.position.set(-0.34, 0.87, -0.02);
  helmetProp.rotation.set(0.18, -0.55, 0.25);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 6, 14), beltMat);
  strap.position.set(0.06, 0.11, 0);
  strap.rotation.y = Math.PI / 2;
  const hShell = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), suitWhite);
  hShell.scale.set(1.0, 1.02, 1.06);
  const hVisor = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 16, 12, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.2, Math.PI * 0.56),
    goldVisorMat
  );
  hVisor.position.set(0, 0.01, 0.028);
  hVisor.rotation.y = Math.PI / 2;
  const hNeckRing = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.02, 8, 18), ringMetal);
  hNeckRing.rotation.x = Math.PI / 2;
  hNeckRing.position.set(0, -0.115, 0);
  const hSideL = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.04, 8), ringMetal);
  hSideL.rotation.z = Math.PI / 2;
  hSideL.position.set(-0.145, 0.0, -0.01);
  const hSideR = hSideL.clone();
  hSideR.position.x = 0.145;
  helmetProp.add(strap, hShell, hVisor, hNeckRing, hSideL, hSideR);
  body.add(helmetProp);

  // === TRONCO ROBUSTO: POLO AZUL-MARINHO NASA (dobras, gola, vista, botões, patches) ===
  const torso = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.0, 0.94),
      new THREE.Vector2(0.268, 0.95),
      new THREE.Vector2(0.305, 1.06), // leve abdômen realista da referência
      new THREE.Vector2(0.315, 1.24),
      new THREE.Vector2(0.328, 1.4),
      new THREE.Vector2(0.275, 1.52),
      new THREE.Vector2(0.165, 1.58),
      new THREE.Vector2(0.0, 1.59),
    ], 22),
    poloNavy
  );
  torso.scale.set(1.07, 1.0, 0.77);
  torso.castShadow = true;
  body.add(torso);

  // Dobras sutis da polo na cintura e peito
  for (const [fy, rad] of [[1.02, 0.29], [1.13, 0.305]] as [number, number][]) {
    const fold = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.012, 6, 20), poloCollar);
    fold.rotation.x = Math.PI / 2;
    fold.scale.set(1.06, 0.76, 1.0);
    fold.position.set(0, fy, 0.005);
    body.add(fold);
  }

  // Ombros largos arredondados
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), poloNavy);
    shoulder.scale.set(1.12, 0.92, 0.92);
    shoulder.position.set(sx * 0.29, 1.44, 0.0);
    body.add(shoulder);
  }

  // Gola polo dobrada com abas + vista com 2 botões
  const collarBase = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.032, 8, 18), poloCollar);
  collarBase.rotation.x = Math.PI / 2;
  collarBase.position.set(0, 1.545, 0.01);
  body.add(collarBase);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.055, 0.025), poloCollar);
    wing.position.set(sx * 0.068, 1.515, 0.145);
    wing.rotation.set(0.45, sx * -0.45, sx * -0.35);
    body.add(wing);
  }
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.17, 0.022), poloCollar);
  placket.position.set(0, 1.43, 0.238);
  body.add(placket);
  for (const by of [1.465, 1.395]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 8), buttonMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, by, 0.252);
    body.add(btn);
  }

  // Logo NASA circular bordado no peito esquerdo (coração)
  const nasaBadge = new THREE.Mesh(
    new THREE.CircleGeometry(0.074, 22),
    new THREE.MeshStandardMaterial({
      map: tex.nasaLogo,
      roughness: 0.5,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  nasaBadge.position.set(0.145, 1.355, 0.246);
  nasaBadge.rotation.y = 0.24;
  body.add(nasaBadge);

  // Crachá NASA metálico discreto preso ao peito direito (ecoa a pista real do jogo!)
  const badgeClip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.016), buckleMat);
  badgeClip.position.set(-0.155, 1.395, 0.244);
  const badgeCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.092, 0.01),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
  );
  badgeCard.position.set(-0.155, 1.335, 0.248);
  badgeCard.rotation.y = -0.22;
  const badgeStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.02, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 })
  );
  badgeStripe.position.set(-0.155, 1.368, 0.25);
  badgeStripe.rotation.y = -0.22;
  body.add(badgeClip, badgeCard, badgeStripe);

  // === BRAÇOS ARTICULADOS COM COTOVELO, RELÓGIO E MÃOS DE 5 DEDOS ===
  const buildDetailedHand = (side: -1 | 1): THREE.Group => {
    const hand = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.038, 0.098), skinMat);
    palm.position.set(0, 0, 0.045);
    const knuckles = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.086, 8), skinMat);
    knuckles.rotation.z = Math.PI / 2;
    knuckles.position.set(0, 0.004, 0.092);
    hand.add(palm, knuckles);

    // Polegar opositor
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0125, 0.042, 4, 6), skinMat);
    thumb.position.set(side * -0.052, -0.012, 0.046);
    thumb.rotation.set(Math.PI * 0.44, 0, side * 0.55);
    hand.add(thumb);

    // 4 dedos articulados levemente curvados (pose tensa/estranha!)
    const lengths = [0.052, 0.058, 0.054, 0.042];
    for (let i = 0; i < 4; i++) {
      const fx = (side === 1 ? -0.033 : 0.033) + (side === 1 ? i * 0.022 : -i * 0.022);
      const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, lengths[i], 4, 6), skinMat);
      seg1.position.set(fx, -0.012, 0.112);
      seg1.rotation.x = Math.PI * 0.58;
      hand.add(seg1);
    }
    return hand;
  };

  const buildArm = (side: -1 | 1): { arm: THREE.Group; forearm: THREE.Group } => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.34, 1.43, 0.01);

    // Manga curta polo com dobra na barra
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.09, 0.23, 14), poloNavy);
    sleeve.position.set(side * 0.055, -0.1, 0.01);
    sleeve.rotation.z = side * 0.36;
    sleeve.castShadow = true;
    const sleeveCuff = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.014, 6, 14), poloCollar);
    sleeveCuff.rotation.x = Math.PI / 2;
    sleeveCuff.rotation.y = side * -0.36;
    sleeveCuff.position.set(side * 0.094, -0.205, 0.01);
    arm.add(sleeve, sleeveCuff);

    // Patch da bandeira americana na manga esquerda (referência do traje espacial!)
    if (side === 1) {
      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(0.082, 0.052),
        new THREE.MeshStandardMaterial({ map: tex.usFlagPatch, roughness: 0.6 })
      );
      flag.position.set(0.145, -0.09, 0.01);
      flag.rotation.y = Math.PI / 2;
      flag.rotation.z = -0.36;
      arm.add(flag);
    }

    // Antebraço articulado no cotovelo
    const forearm = new THREE.Group();
    forearm.position.set(side * 0.115, -0.235, 0.02);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), skinMat);
    const fMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.054, 0.3, 12), skinMat);
    fMesh.rotation.x = Math.PI / 2;
    fMesh.position.set(side * -0.015, -0.02, 0.145);
    fMesh.rotation.z = side * -0.12;
    fMesh.castShadow = true;
    forearm.add(elbow, fMesh);

    // Relógio tático preto detalhado no pulso esquerdo
    if (side === 1) {
      const strapWatch = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 6, 14), watchBodyMat);
      strapWatch.position.set(-0.028, -0.02, 0.245);
      const caseWatch = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.016, 12), watchBodyMat);
      caseWatch.position.set(-0.028, 0.036, 0.245);
      const dialWatch = new THREE.Mesh(new THREE.CircleGeometry(0.021, 12), watchDialMat);
      dialWatch.rotation.x = -Math.PI / 2;
      dialWatch.position.set(-0.028, 0.045, 0.245);
      forearm.add(strapWatch, caseWatch, dialWatch);
    }

    const hand = buildDetailedHand(side);
    hand.position.set(side * -0.035, -0.022, 0.285);
    hand.rotation.z = side * -0.18;
    forearm.add(hand);

    arm.add(forearm);
    return { arm, forearm };
  };

  const { arm: armR, forearm: forearmR } = buildArm(-1);
  const { arm: armL, forearm: forearmL } = buildArm(1);
  body.add(armR, armL);

  // === CABEÇA CARECA ESCULPIDA EM 3D REAL (ZERO foto colada chapada!) ===
  const head = new THREE.Group();
  head.position.set(0, 1.71, 0.035);

  // Pescoço grosso e forte característico do Mateo + papada discreta
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.158, 0.17, 16), skinMat);
  neck.position.set(0, -0.145, -0.01);
  const jowl = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10), skinMat);
  jowl.scale.set(1.12, 0.62, 0.96);
  jowl.position.set(0, -0.105, 0.055);
  head.add(neck, jowl);

  // Crânio principal careca arredondado (UV esférica alinhada com +Z)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.178, 24, 18), headSkinMat);
  skull.scale.set(0.95, 1.14, 0.99);
  skull.rotation.y = -Math.PI / 2;
  skull.castShadow = true;
  head.add(skull);

  // Arco da testa / sobrancelhas esculpido (dá expressão marcante sob luz!)
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.032, 0.048), skinMat);
  brow.position.set(0, 0.068, 0.148);
  brow.rotation.x = 0.18;
  head.add(brow);

  // Olhos 3D com globo ocular, íris, brilho e pálpebras articuladas!
  const makeEye = (sx: -1 | 1): { eye: THREE.Mesh; lid: THREE.Mesh } => {
    const eyeSocket = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x6f4338, roughness: 0.9 })
    );
    eyeSocket.position.set(sx * 0.058, 0.03, 0.148);
    head.add(eyeSocket);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), scleraMat);
    eyeball.position.set(sx * 0.058, 0.03, 0.156);
    head.add(eyeball);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 10, 8), irisMat);
    iris.position.set(sx * 0.058, 0.03, 0.177);
    head.add(iris);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.027, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      skinMat
    );
    lid.position.set(sx * 0.058, 0.031, 0.156);
    lid.rotation.x = -0.35; // semicerrada inquietante por padrão
    head.add(lid);

    return { eye: eyeball, lid };
  };
  const { eye: eyeL, lid: eyelidL } = makeEye(-1);
  const { eye: eyeR, lid: eyelidR } = makeEye(1);

  // Nariz largo esculpido (ponte, ponta e narinas)
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.068, 0.038), skinMat);
  noseBridge.position.set(0, 0.012, 0.172);
  noseBridge.rotation.x = -0.22;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.031, 10, 8), skinMat);
  noseTip.scale.set(1.18, 0.78, 1.05);
  noseTip.position.set(0, -0.02, 0.184);
  for (const sx of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 6), mouthDark);
    nostril.position.set(sx * 0.017, -0.031, 0.19);
    head.add(nostril);
  }
  head.add(noseBridge, noseTip);

  // Bochechas cheias dando o sorriso inquietante característico
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), skinMat);
    cheek.scale.set(0.95, 0.85, 0.82);
    cheek.position.set(sx * 0.095, -0.028, 0.122);
    head.add(cheek);

    // Orelhas esculpidas
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), skinMat);
    ear.scale.set(0.45, 1.25, 0.82);
    ear.position.set(sx * 0.162, 0.006, -0.012);
    head.add(ear);
    const earHole = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), lipMat);
    earHole.scale.set(0.5, 1.1, 0.65);
    earHole.position.set(sx * 0.168, 0.0, -0.006);
    head.add(earHole);
  }

  // Cavidade bucal com dentes superiores + lábio superior
  const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.042, 0.032), mouthDark);
  mouthCavity.position.set(0, -0.078, 0.155);
  const upperLip = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.013, 6, 14, Math.PI), lipMat);
  upperLip.position.set(0, -0.072, 0.165);
  upperLip.rotation.z = Math.PI;
  const upperTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.016), toothMat);
  upperTeeth.position.set(0, -0.068, 0.166);
  head.add(mouthCavity, upperLip, upperTeeth);

  // Mandíbula inferior articulada com queixo e lábio inferior (abre no susto/sorriso!)
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.078, 0.115);
  const lowerLip = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.013, 6, 14, Math.PI), lipMat);
  lowerLip.position.set(0, -0.012, 0.052);
  lowerLip.rotation.z = Math.PI;
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), skinMat);
  chin.scale.set(1.22, 0.72, 0.85);
  chin.position.set(0, -0.048, 0.025);
  jaw.add(lowerLip, chin);
  head.add(jaw);

  body.add(head);
  g.add(body);
  return {
    group: g,
    body,
    head,
    armL,
    armR,
    forearmL,
    forearmR,
    legL,
    legR,
    eyelidL,
    eyelidR,
    helmetProp,
    jaw,
    eyeL,
    eyeR,
  };
}

/**
 * Animação coerente e articulada compartilhada entre jogo, câmeras e Galeria 3D.
 * Todos os membros rotacionam nos pivôs reais (ombros, cotovelos, quadris, pescoço, pálpebras e mandíbula).
 */
export function applyMateoPose(
  model: CharacterModelHandle,
  mode: MateoAnimMode,
  elapsed: number
): void {
  const { body, head, armL, armR, forearmL, forearmR, legL, legR, eyelidL, eyelidR, jaw, helmetProp } = model;
  if (!body || !head || !armL || !armR || !forearmL || !forearmR || !legL || !legR) return;

  // Reset suave base
  let bodyY = 0;
  let bodyRotX = 0;
  let headRotX = 0;
  let headRotY = 0;
  let headRotZ = 0;
  let jawRotX = 0.06;
  let lidRotX = -0.35;
  let armLX = -0.22;
  let armRX = -0.22;
  let foreLX = -0.58;
  let foreRX = -0.52;
  let legLX = 0;
  let legRX = 0;

  if (mode === 'idle_stare') {
    bodyY = Math.sin(elapsed * 1.9) * 0.015;
    headRotZ = Math.sin(elapsed * 0.95) * 0.09;
    headRotY = Math.sin(elapsed * 0.65) * 0.14;
    headRotX = -0.04 + Math.sin(elapsed * 1.4) * 0.03;
    jawRotX = 0.08 + Math.max(0, Math.sin(elapsed * 1.1)) * 0.08;
    lidRotX = -0.28 + Math.sin(elapsed * 0.8) * 0.09;
    armLX = -0.25 + Math.sin(elapsed * 1.5) * 0.06;
    armRX = -0.2 + Math.sin(elapsed * 1.5 + 0.6) * 0.06;
    foreLX = -0.68;
    foreRX = -0.54;
  } else if (mode === 'walk') {
    const stride = elapsed * 4.6;
    bodyY = Math.abs(Math.sin(stride)) * 0.045;
    bodyRotX = 0.07;
    legLX = Math.sin(stride) * 0.36;
    legRX = -Math.sin(stride) * 0.36;
    armLX = -0.15 - Math.sin(stride) * 0.28;
    armRX = -0.15 + Math.sin(stride) * 0.28;
    foreLX = -0.52 + Math.sin(stride) * 0.12;
    foreRX = -0.52 - Math.sin(stride) * 0.12;
    headRotZ = Math.sin(stride * 0.5) * 0.06;
    headRotX = -0.05;
    lidRotX = -0.32;
    jawRotX = 0.08;
  } else if (mode === 'steal_keys') {
    bodyY = -0.11 + Math.sin(elapsed * 3.8) * 0.015;
    bodyRotX = 0.28;
    legLX = -0.16;
    legRX = 0.16;
    armRX = -0.82 + Math.sin(elapsed * 8.5) * 0.12;
    foreRX = -0.22 + Math.sin(elapsed * 8.5) * 0.18;
    armLX = -0.28;
    foreLX = -0.85;
    headRotY = Math.sin(elapsed * 2.4) * 0.42;
    headRotX = 0.12;
    lidRotX = -0.18;
    jawRotX = 0.14;
  } else if (mode === 'hide_object') {
    bodyY = -0.16;
    bodyRotX = 0.34;
    legLX = -0.22;
    legRX = -0.12;
    armLX = -0.68 + Math.sin(elapsed * 4.5) * 0.08;
    armRX = -0.62 - Math.sin(elapsed * 4.5) * 0.08;
    foreLX = -0.35;
    foreRX = -0.35;
    headRotY = Math.sin(elapsed * 1.8) * 0.48;
    headRotX = -0.08;
    lidRotX = -0.22;
    jawRotX = 0.1;
  } else if (mode === 'spotted') {
    bodyY = 0.01;
    bodyRotX = -0.03;
    headRotZ = 0.2 + Math.sin(elapsed * 18) * 0.018;
    headRotX = -0.06;
    lidRotX = -0.92; // olhos arregalados inquietantes!
    jawRotX = 0.24 + Math.sin(elapsed * 9) * 0.04;
    armLX = -0.38;
    armRX = -0.36;
    foreLX = -0.95;
    foreRX = -0.92;
  } else if (mode === 'jumpscare') {
    bodyY = Math.sin(elapsed * 32) * 0.045;
    bodyRotX = 0.14;
    headRotZ = Math.sin(elapsed * 26) * 0.12;
    headRotX = -0.05;
    lidRotX = -1.08;
    jawRotX = 0.42 + Math.abs(Math.sin(elapsed * 28)) * 0.24;
    armLX = -1.08 + Math.sin(elapsed * 24) * 0.16;
    armRX = -1.08 - Math.sin(elapsed * 24) * 0.16;
    foreLX = -0.28;
    foreRX = -0.28;
  }

  body.position.y = bodyY;
  body.rotation.x = bodyRotX;
  head.rotation.set(headRotX, headRotY, headRotZ);
  if (jaw) jaw.rotation.x = jawRotX;
  if (eyelidL) eyelidL.rotation.x = lidRotX;
  if (eyelidR) eyelidR.rotation.x = lidRotX;
  armL.rotation.x = armLX;
  armR.rotation.x = armRX;
  forearmL.rotation.x = foreLX;
  forearmR.rotation.x = foreRX;
  legL.rotation.x = legLX;
  legR.rotation.x = legRX;
  if (helmetProp) {
    helmetProp.rotation.x = 0.18 + Math.sin(elapsed * 2.2) * 0.04;
  }
}

/**
 * Mãos em primeira pessoa mais detalhadas com mangas, dedos e itens realistas.
 * Nota: o milkshake contaminado (Grimace Shake) possui apenas uma SUTIL tonalidade roxa.
 */
export interface PlayerHandsHandle {
  group: THREE.Group;
  leftHand: THREE.Group;
  rightHand: THREE.Group;
  heldItemGroup: THREE.Group;
  updateHeldItem: (type: ItemType | null, contaminated?: boolean) => void;
}

export function createPlayerHands(tex: GameTextureSet): PlayerHandsHandle {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9b193, roughness: 0.72 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x20232e, roughness: 0.86 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0x33384a, roughness: 0.8 });

  function makeHand(side: -1 | 1): THREE.Group {
    const h = new THREE.Group();
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.44, 10), sleeveMat);
    forearm.rotation.x = Math.PI / 2;
    forearm.position.set(0, 0, 0.22);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0, 0.02);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.13), skinMat);
    palm.position.set(0, 0.008, -0.05);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.055, 4, 6), skinMat);
    thumb.position.set(side * -0.066, 0.028, -0.04);
    thumb.rotation.x = -0.5;
    h.add(forearm, cuff, palm, thumb);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.05, 4, 6), skinMat);
      f.position.set(-0.04 + i * 0.026, 0.01, -0.135);
      f.rotation.x = Math.PI * 0.46;
      h.add(f);
    }
    h.position.set(side * 0.34, -0.28, -0.52);
    h.rotation.y = side * -0.18;
    return h;
  }

  const leftHand = makeHand(-1);
  const rightHand = makeHand(1);
  const heldItemGroup = new THREE.Group();
  heldItemGroup.position.set(-0.02, 0.09, -0.09);
  rightHand.add(heldItemGroup);

  group.add(leftHand, rightHand);

  let currentKey = '';
  const updateHeldItem = (type: ItemType | null, contaminated = false) => {
    const key = `${type ?? 'none'}_${contaminated ? '1' : '0'}`;
    if (key === currentKey) return;
    currentKey = key;
    while (heldItemGroup.children.length > 0) {
      heldItemGroup.remove(heldItemGroup.children[0]);
    }
    if (!type) return;

    if (type === ItemType.NUGGETS) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.11, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.58 })
      );
      const nug = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 10, 8),
        new THREE.MeshStandardMaterial({ map: tex.nuggetCrust, bumpMap: tex.nuggetBump, bumpScale: 0.012, roughness: 0.88 })
      );
      nug.position.y = 0.07;
      heldItemGroup.add(box, nug);
    } else if (type === ItemType.WATER) {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.19, 12),
        new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.12, transparent: true, opacity: 0.84, clearcoat: 0.9 })
      );
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.04, 8),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
      );
      cap.position.y = 0.11;
      heldItemGroup.add(bottle, cap);
    } else if (type === ItemType.MILKSHAKE) {
      // Diferença discreta mas identificável (sem texto!): tom roxo-baga mais denso
      const cupColor = contaminated ? 0x8a5bc7 : 0xf27cb8;
      const strawColor = contaminated ? 0x6d28d9 : 0xec4899;
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.042, 0.17, 14),
        new THREE.MeshPhysicalMaterial({ color: cupColor, roughness: 0.2, clearcoat: 0.7 })
      );
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.058, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: contaminated ? 0xe9ddff : 0xfafafa, roughness: 0.28 })
      );
      lid.position.y = 0.085;
      const straw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.15, 6),
        new THREE.MeshStandardMaterial({ color: strawColor, roughness: 0.4 })
      );
      straw.position.set(0.01, 0.14, 0);
      straw.rotation.z = -0.15;
      heldItemGroup.add(cup, lid, straw);
    } else if (type === ItemType.CROWBAR) {
      const steel = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.82 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8), steel);
      shaft.position.set(0, 0.14, -0.06);
      shaft.rotation.x = 0.28;
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 10, Math.PI), steel);
      hook.position.set(0, 0.4, -0.14);
      hook.rotation.y = Math.PI / 2;
      heldItemGroup.add(shaft, hook);
    } else if (type === ItemType.KEY) {
      const brass = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.2, metalness: 0.94 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 12), brass);
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.14, 0.012), brass);
      stem.position.y = -0.09;
      heldItemGroup.add(ring, stem);
    } else if (type === ItemType.TRASH) {
      const bag = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x202126, roughness: 0.52 })
      );
      bag.scale.set(1, 1.15, 0.9);
      heldItemGroup.add(bag);
    }
  };

  return { group, leftHand, rightHand, heldItemGroup, updateHeldItem };
}

/**
 * Entidade extra (independente dos 9 memes oficiais): A APARIÇÃO.
 * Esculpida em 3D com volume real (sem plano 2D!):
 * - Crânio pálido monocromático granulado com boca escancarada de grito.
 * - Braços erguidos com mãos abertas e 5 dedos afastados.
 * - Tronco sombrio desfazendo-se em fragmentos e nuvem de partículas de poeira 3D.
 */
export interface ApparitionModelHandle {
  group: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  jaw: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
  dustPoints: THREE.Points;
  dustBasePositions: Float32Array;
  dustVelocities: Float32Array;
  setDissolve: (ratio: number, elapsed: number) => void;
}

export function buildApparition(tex: GameTextureSet): ApparitionModelHandle {
  const group = new THREE.Group();
  const body = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];

  // Paleta monocromática fiel à referência (pale ash baby em P&B granulado)
  const skinMat = new THREE.MeshStandardMaterial({
    map: tex.apparitionBody,
    color: 0xd8d8de,
    roughness: 0.9,
    transparent: true,
    opacity: 0.96,
  });
  const ashLightMat = new THREE.MeshStandardMaterial({
    map: tex.apparitionBody,
    color: 0xbcbcc4,
    roughness: 0.97,
    transparent: true,
    opacity: 0.94,
  });
  const ashDarkMat = new THREE.MeshStandardMaterial({
    map: tex.apparitionBody,
    color: 0x62626b,
    roughness: 0.99,
    transparent: true,
    opacity: 0.92,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex.apparitionFace,
    color: 0xededf2,
    roughness: 0.86,
    transparent: true,
    opacity: 0.98,
  });
  const cavityMat = new THREE.MeshStandardMaterial({
    color: 0x050507,
    roughness: 1.0,
    transparent: true,
    opacity: 0.99,
  });
  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0x86868f,
    roughness: 0.88,
    transparent: true,
    opacity: 0.96,
  });
  const smokeMat = new THREE.MeshStandardMaterial({
    map: tex.dustParticle,
    color: 0x72727a,
    roughness: 1.0,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  materials.push(skinMat, ashLightMat, ashDarkMat, faceMat, cavityMat, tongueMat, smokeMat);

  // === Monte largo de cinzas / grânulos grossos na base (y = 0 .. 0.82) ===
  const moundGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.72),
    new THREE.Vector2(0.28, 0.68),
    new THREE.Vector2(0.56, 0.48),
    new THREE.Vector2(0.84, 0.2),
    new THREE.Vector2(0.98, 0.02),
    new THREE.Vector2(0.0, 0.0),
  ], 18);
  const mound = new THREE.Mesh(moundGeo, ashLightMat);
  mound.scale.set(1.18, 1.0, 0.88);
  body.add(mound);

  // 42 torrões irregulares de cinzas/poeira formando a textura granulada da base
  const chunkGeoA = new THREE.DodecahedronGeometry(0.11, 0);
  const chunkGeoB = new THREE.IcosahedronGeometry(0.085, 0);
  for (let i = 0; i < 42; i++) {
    const t = i / 42;
    const angle = i * 2.39996;
    const ring = 0.14 + Math.sqrt(t) * 0.78;
    const height = Math.max(0.05, (1 - ring * 0.92) * 0.74 + Math.sin(i * 3.7) * 0.06);
    const chunk = new THREE.Mesh(
      i % 2 === 0 ? chunkGeoA : chunkGeoB,
      i % 3 === 0 ? ashDarkMat : ashLightMat
    );
    const sx = 0.68 + ((i * 19) % 10) * 0.085;
    const sy = 0.55 + ((i * 13) % 10) * 0.075;
    const sz = 0.68 + ((i * 23) % 10) * 0.08;
    chunk.scale.set(sx, sy, sz);
    chunk.position.set(
      Math.cos(angle) * ring * 1.12,
      height,
      Math.sin(angle) * ring * 0.78 + 0.08
    );
    chunk.rotation.set(i * 0.8, i * 1.3, i * 0.5);
    body.add(chunk);
  }

  // === Tronco / ombros gordinhos pálidos emergindo do monte de cinzas ===
  const torsoGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.08, 0.52),
    new THREE.Vector2(0.36, 0.62),
    new THREE.Vector2(0.38, 0.86),
    new THREE.Vector2(0.42, 1.04),
    new THREE.Vector2(0.28, 1.15),
    new THREE.Vector2(0.14, 1.18),
  ], 16);
  const torso = new THREE.Mesh(torsoGeo, skinMat);
  torso.scale.set(1.08, 1.0, 0.74);
  body.add(torso);

  // Peito / ombros mais cheios e arredondados na frente
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skinMat);
    shoulder.scale.set(1.08, 0.9, 0.85);
    shoulder.position.set(sx * 0.29, 1.0, 0.02);
    body.add(shoulder);
  }

  // === Cabeça careca pálida e arredondada (sem capuz!), centro em y=1.46 ===
  const head = new THREE.Group();
  head.position.set(0, 1.46, 0.06);

  // Crânio liso arredondado com textura facial em UV esférica (-PI/2 aponta para +Z)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.31, 22, 18), faceMat);
  skull.scale.set(0.88, 1.08, 0.92);
  skull.rotation.y = -Math.PI / 2;
  head.add(skull);

  // Volume da testa saliente (efeito expressivo do bebê careca)
  const forehead = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), skinMat);
  forehead.scale.set(0.92, 0.65, 0.65);
  forehead.position.set(0, 0.14, 0.06);
  head.add(forehead);

  // Bochechas / vincos contraídos nas laterais do rosto
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), skinMat);
    cheek.scale.set(0.88, 1.15, 0.72);
    cheek.position.set(sx * 0.165, -0.05, 0.185);
    head.add(cheek);

    // Olho bem apertado (pequena fenda escura afundada sob a testa)
    const eyeSlit = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.022, 0.04), cavityMat);
    eyeSlit.position.set(sx * 0.095, 0.075, 0.258);
    eyeSlit.rotation.z = sx * -0.14;
    head.add(eyeSlit);
  }

  // Nariz curto esculpido acima da boca aberta
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
  nose.scale.set(1.05, 0.85, 1.0);
  nose.position.set(0, 0.022, 0.27);
  head.add(nose);

  // Boca gigantesca escancarada em grito vertical-oval com língua interna visível
  const mouthHole = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), cavityMat);
  mouthHole.scale.set(0.76, 1.38, 0.56);
  mouthHole.position.set(0, -0.115, 0.228);
  head.add(mouthHole);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), tongueMat);
  tongue.scale.set(0.78, 1.45, 0.65);
  tongue.position.set(-0.015, -0.18, 0.245);
  tongue.rotation.z = 0.18;
  head.add(tongue);

  // Mandíbula inferior pálida animável no jumpscare
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8), skinMat);
  jaw.scale.set(1.12, 0.62, 0.82);
  jaw.position.set(0, -0.275, 0.155);
  head.add(jaw);

  // === Nuvem de fumaça / cinza escura pairando atrás da cabeça ===
  const smokeOffsets: [number, number, number, number][] = [
    [-0.22, 0.42, -0.34, 0.72],
    [0.24, 0.46, -0.36, 0.78],
    [0.0, 0.56, -0.4, 0.86],
    [-0.36, 0.18, -0.32, 0.62],
    [0.38, 0.22, -0.34, 0.64],
  ];
  for (const [ox, oy, oz, sc] of smokeOffsets) {
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(sc, sc), smokeMat);
    puff.position.set(ox, oy, oz);
    head.add(puff);
  }

  body.add(head);

  // === Braços curtos e gordinhos erguidos bem abertos em pose de "V" com 5 dedos espalmados ===
  const makeRaisedArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    // Pivô no ombro para permitir tremor sutil em engine.ts sem quebrar o "V"
    arm.position.set(side * 0.31, 0.96, 0.04);

    // Braço superior saindo aberto para o lado e ligeiramente para cima
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.105, 0.38, 10), skinMat);
    upper.position.set(side * 0.17, 0.12, 0.05);
    upper.rotation.z = side * -1.08;
    upper.rotation.x = 0.2;
    arm.add(upper);

    // Cotovelo arredondado
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), skinMat);
    elbow.position.set(side * 0.33, 0.22, 0.09);
    arm.add(elbow);

    // Antebraço grosso subindo em diagonal aberta para fora (formato V clássico)
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.36, 10), skinMat);
    fore.position.set(side * 0.42, 0.4, 0.15);
    fore.rotation.z = side * -0.46;
    fore.rotation.x = 0.28;
    arm.add(fore);

    // Mão pálida aberta voltada para frente com 5 dedos bem separados
    const hand = new THREE.Group();
    hand.position.set(side * 0.5, 0.58, 0.21);
    hand.rotation.z = side * -0.32;
    hand.rotation.y = side * -0.18;
    hand.rotation.x = 0.12;

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), skinMat);
    palm.scale.set(1.05, 1.0, 0.44);
    hand.add(palm);

    // Polegar apontando bem para dentro + 4 dedos abertos em leque
    const fingerSpecs = [
      { angle: side * 1.18, len: 0.125, rad: 0.022, offX: side * -0.075, offY: 0.01 }, // Polegar
      { angle: side * 0.48, len: 0.145, rad: 0.019, offX: side * -0.052, offY: 0.072 }, // Indicador
      { angle: side * 0.12, len: 0.16, rad: 0.019, offX: side * -0.012, offY: 0.082 }, // Médio
      { angle: side * -0.24, len: 0.148, rad: 0.018, offX: side * 0.032, offY: 0.074 }, // Anelar
      { angle: side * -0.62, len: 0.125, rad: 0.017, offX: side * 0.068, offY: 0.052 }, // Mindinho
    ];
    for (const fs of fingerSpecs) {
      const fGeo = new THREE.CylinderGeometry(fs.rad * 0.72, fs.rad, fs.len, 6);
      const finger = new THREE.Mesh(fGeo, skinMat);
      finger.position.set(
        fs.offX - Math.sin(fs.angle) * fs.len * 0.42,
        fs.offY + Math.cos(fs.angle) * fs.len * 0.42,
        0.01
      );
      finger.rotation.z = fs.angle;
      hand.add(finger);

      const tip = new THREE.Mesh(new THREE.SphereGeometry(fs.rad * 0.72, 6, 5), skinMat);
      tip.position.set(
        fs.offX - Math.sin(fs.angle) * fs.len * 0.88,
        fs.offY + Math.cos(fs.angle) * fs.len * 0.88,
        0.01
      );
      hand.add(tip);
    }

    arm.add(hand);
    return arm;
  };

  const armL = makeRaisedArm(-1);
  const armR = makeRaisedArm(1);
  body.add(armL, armR);
  group.add(body);

  // === Nuvem leve de 260 partículas de cinza/poeira 3D (otimizada para hardware modesto) ===
  const dustCount = 260;
  const dustBasePositions = new Float32Array(dustCount * 3);
  const dustPositions = new Float32Array(dustCount * 3);
  const dustVelocities = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const isCrownSmoke = i < 70;
    const r = isCrownSmoke
      ? 0.12 + ((i * 53) % 100) / 100 * 0.58
      : 0.15 + ((i * 73) % 100) / 100 * 0.85;
    const y = isCrownSmoke
      ? 1.45 + ((i * 31) % 100) / 100 * 0.78
      : 0.08 + ((i * 37) % 100) / 100 * 1.48;
    const zOffset = isCrownSmoke ? -0.25 : 0;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.72 + zOffset;
    dustBasePositions[i * 3] = x;
    dustBasePositions[i * 3 + 1] = y;
    dustBasePositions[i * 3 + 2] = z;
    dustPositions[i * 3] = x;
    dustPositions[i * 3 + 1] = y;
    dustPositions[i * 3 + 2] = z;
    dustVelocities[i * 3] = Math.cos(a) * (0.48 + ((i * 19) % 10) * 0.14);
    dustVelocities[i * 3 + 1] = 0.52 + ((i * 29) % 10) * 0.18;
    dustVelocities[i * 3 + 2] = Math.sin(a) * (0.48 + ((i * 41) % 10) * 0.14);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    map: tex.dustParticle,
    size: 0.15,
    color: 0xd8d8e0,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  const setDissolve = (ratio: number, elapsed: number) => {
    const r = Math.max(0, Math.min(1, ratio));
    const bodyAlpha = Math.max(0, 1 - r * 1.15);
    skinMat.opacity = 0.96 * bodyAlpha;
    ashLightMat.opacity = 0.94 * bodyAlpha;
    ashDarkMat.opacity = 0.92 * bodyAlpha;
    faceMat.opacity = 0.98 * bodyAlpha;
    cavityMat.opacity = 0.99 * bodyAlpha;
    tongueMat.opacity = 0.96 * bodyAlpha;
    smokeMat.opacity = 0.36 * bodyAlpha;
    dustMat.opacity = r < 0.85 ? 0.5 + r * 0.45 : ((1 - r) / 0.15) * 0.95;
    dustMat.size = 0.13 + r * 0.18;

    const attr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i++) {
      const bx = dustBasePositions[i * 3];
      const by = dustBasePositions[i * 3 + 1];
      const bz = dustBasePositions[i * 3 + 2];
      const vx = dustVelocities[i * 3];
      const vy = dustVelocities[i * 3 + 1];
      const vz = dustVelocities[i * 3 + 2];
      const drift = Math.sin(elapsed * 1.8 + i * 0.37) * 0.055;
      attr.setXYZ(
        i,
        bx + vx * r * 1.55 + drift,
        by + vy * r * 1.7 + Math.cos(elapsed * 1.3 + i) * 0.04,
        bz + vz * r * 1.55
      );
    }
    attr.needsUpdate = true;
  };

  group.visible = false;
  return {
    group,
    body,
    head,
    armL,
    armR,
    jaw,
    materials,
    dustPoints,
    dustBasePositions,
    dustVelocities,
    setDissolve,
  };
}

