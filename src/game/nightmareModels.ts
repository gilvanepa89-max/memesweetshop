/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { CharacterModelHandle } from './models';
import { CharacterId } from './types';

const OVERLAY_TAG = '__nightmare_structural_overlay__';

/**
 * Transforma estruturalmente os 9 modelos oficiais em versões NIGHTMARE para a Noite 6.
 * NÃO é apenas recolorir e pôr olhos vermelhos: cada personagem recebe modificações
 * geométricas exclusivas (espinhos, coroas quebradas, dentes/garras, dutos retorcidos,
 * esporões de asa, visor estilhaçado vazando luz, runas flutuantes, etc.) preservando
 * sua silhueta reconhecível. Todas as peças marcadas podem ser removidas ao sair da Noite 6.
 */
export function applyNightmareVariant(id: CharacterId, handle: CharacterModelHandle): void {
  removeNightmareVariant(handle);

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1a151c,
    roughness: 0.42,
    metalness: 0.82,
  });
  const rustMat = new THREE.MeshStandardMaterial({
    color: 0x4b1d1d,
    roughness: 0.72,
    metalness: 0.45,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xd8cdb8,
    roughness: 0.6,
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff2a3a,
    emissive: 0xff1122,
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });
  const violetGlowMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.45,
    roughness: 0.25,
  });

  const mark = (obj: THREE.Object3D, parent: THREE.Object3D) => {
    obj.name = OVERLAY_TAG;
    obj.userData.nightmareAdded = true;
    parent.add(obj);
  };

  // Escurece ligeiramente os materiais existentes com uma película de desgaste (salva backup no userData)
  handle.group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      if (m instanceof THREE.MeshStandardMaterial && !m.userData.__origColorHex) {
        m.userData.__origColorHex = m.color.getHex();
        m.userData.__origEmissiveHex = m.emissive.getHex();
        m.userData.__origEmissiveInt = m.emissiveIntensity;
        m.userData.__origRoughness = m.roughness;
        m.color.multiplyScalar(0.68);
        m.roughness = Math.min(1, m.roughness + 0.14);
      }
    });
  });

  const root = new THREE.Group();
  const bodyTarget = handle.body || handle.group;
  const headTarget = handle.head || handle.group;

  switch (id) {
    case CharacterId.OIIAIOIIIAI: {
      // Espinhos dorsais e halo de cacos geométricos flutuantes + presas metálicas
      for (let i = 0; i < 6; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18 + (i % 2) * 0.05, 5), ironMat);
        spike.position.set(0, 0.56, -0.28 + i * 0.11);
        spike.rotation.x = -0.35 + i * 0.12;
        mark(spike, bodyTarget);
      }
      const shardRing = new THREE.Group();
      shardRing.position.set(0, 0.72, 0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), i % 2 === 0 ? emberMat : ironMat);
        shard.scale.set(0.5, 1.8, 0.5);
        shard.position.set(Math.cos(a) * 0.52, Math.sin(a * 2) * 0.06, Math.sin(a) * 0.52);
        shard.rotation.set(a, a * 0.7, 0.4);
        shardRing.add(shard);
      }
      mark(shardRing, root);
      break;
    }

    case CharacterId.LIXEIRA_FREDDY: {
      // Chapéu rasgado gigante, dentes de ferro na borda da tampa e antenas entortadas
      for (let i = -3; i <= 3; i++) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.14, 4), boneMat);
        tooth.position.set(i * 0.088, 0.94, 0.34);
        tooth.rotation.x = Math.PI;
        mark(tooth, root);
      }
      const rebarL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.48, 6), rustMat);
      rebarL.position.set(-0.34, 1.15, -0.1);
      rebarL.rotation.z = 0.48;
      const rebarR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.52, 6), rustMat);
      rebarR.position.set(0.32, 1.18, -0.05);
      rebarR.rotation.z = -0.58;
      mark(rebarL, root);
      mark(rebarR, root);
      const chestCrack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.08), emberMat);
      chestCrack.position.set(0, 0.58, 0.36);
      chestCrack.rotation.z = 0.25;
      mark(chestCrack, root);
      break;
    }

    case CharacterId.SKIBIDI_TOILET: {
      // Canos enferrujados salientes nas laterais, presas na borda do vaso e aura de fenda escura
      for (const sx of [-1, 1]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.72, 8), rustMat);
        pipe.position.set(sx * 0.44, 0.85, -0.15);
        pipe.rotation.z = sx * -0.45;
        pipe.rotation.x = 0.2;
        mark(pipe, root);

        const valve = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 10), emberMat);
        valve.position.set(sx * 0.56, 1.05, -0.08);
        valve.rotation.y = Math.PI / 2;
        mark(valve, root);
      }
      for (let i = -2; i <= 2; i++) {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.13, 4), boneMat);
        fang.position.set(i * 0.1, 0.65, 0.38);
        mark(fang, root);
      }
      break;
    }

    case CharacterId.SMURF_CAT: {
      // Cajado farpado com cristal carmesim, chapéu de cogumelo rachado com espinhos e olhos brilhando
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spine = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.19, 5), rustMat);
        spine.position.set(Math.cos(a) * 0.28, 0.78, Math.sin(a) * 0.28);
        spine.rotation.z = -Math.cos(a) * 0.9;
        spine.rotation.x = Math.sin(a) * 0.9;
        mark(spine, bodyTarget);
      }
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), emberMat);
      crystal.scale.set(0.7, 1.5, 0.7);
      crystal.position.set(0.38, 0.95, 0.14);
      mark(crystal, bodyTarget);
      break;
    }

    case CharacterId.GEGAGEDIGEDAGEDAGO: {
      // Coroa de pregos metálicos, olhos em brasa e cicatriz/grampos no nugget
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const nail = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 5), ironMat);
        nail.position.set(Math.cos(a) * 0.22, 0.54, Math.sin(a) * 0.18);
        nail.rotation.z = -Math.cos(a) * 0.45;
        mark(nail, headTarget);
      }
      const crack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.08), emberMat);
      crack.position.set(0, 0.32, 0.22);
      crack.rotation.z = -0.35;
      mark(crack, headTarget);
      break;
    }

    case CharacterId.MEOWL: {
      // Esporões ósseos nas asas, coroa de chifres ramificados e garras reforçadas
      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.28, 5), boneMat);
        horn.position.set(sx * 0.18, 0.96, 0.02);
        horn.rotation.z = sx * -0.42;
        horn.rotation.x = -0.25;
        mark(horn, bodyTarget);

        const spur = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 5), ironMat);
        spur.position.set(sx * 0.42, 0.58, 0.05);
        spur.rotation.z = sx * -1.15;
        mark(spur, bodyTarget);
      }
      const rune = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 6, 14), emberMat);
      rune.position.set(0, 0.88, -0.22);
      mark(rune, bodyTarget);
      break;
    }

    case CharacterId.STRAWBERRY_ELEPHANT: {
      // Presas gigantes curvadas de osso, sementes-espinhos de ferro pelo dorso e fenda vulcânica
      for (const sx of [-1, 1]) {
        const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.68, 7), boneMat);
        tusk.position.set(sx * 0.28, 0.88, 0.68);
        tusk.rotation.x = 1.15;
        tusk.rotation.z = sx * -0.18;
        mark(tusk, root);
      }
      for (let i = 0; i < 8; i++) {
        const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 5), ironMat);
        const angle = (i / 8) * Math.PI * 2;
        thorn.position.set(Math.cos(angle) * 0.46, 1.05 + (i % 2) * 0.18, Math.sin(angle) * 0.48 - 0.15);
        thorn.rotation.z = -Math.cos(angle) * 0.55;
        mark(thorn, bodyTarget);
      }
      const coreCrack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.14), emberMat);
      coreCrack.position.set(0, 0.96, 0.56);
      coreCrack.rotation.z = 0.22;
      mark(coreCrack, bodyTarget);
      break;
    }

    case CharacterId.MATEO_O_ALGO: {
      // Armadura de ferro nos ombros, cacos flutuantes ao redor do capacete dourado, colar de luz violeta/carmesim e postura torta
      for (const sx of [-1, 1]) {
        const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), ironMat);
        pauldron.position.set(sx * 0.27, 1.38, 0);
        pauldron.rotation.z = sx * -0.65;
        mark(pauldron, root);

        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 4), boneMat);
        claw.position.set(sx * 0.34, 0.72, 0.16);
        claw.rotation.x = 1.1;
        mark(claw, root);
      }
      // Visor rachado vazando brilho sombrio no capacete (no quadril direito)
      const visorLeak = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.04), violetGlowMat);
      visorLeak.position.set(0.28, 0.94, 0.17);
      visorLeak.rotation.z = 0.45;
      mark(visorLeak, root);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 6, 16), emberMat);
      halo.position.set(0, 1.72, -0.06);
      halo.rotation.x = Math.PI / 2 - 0.35;
      mark(halo, headTarget);
      break;
    }

    case CharacterId.GRIMACE: {
      // Cristas espinhosas roxas/pretas nas costas, mandíbula com presas enormes e coroa sombria flutuante
      for (let i = 0; i < 6; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 5), violetGlowMat);
        const a = (i / 6) * Math.PI * 2;
        spike.position.set(Math.cos(a) * 0.42, 1.35 + (i % 2) * 0.14, Math.sin(a) * 0.34);
        spike.rotation.z = -Math.cos(a) * 0.52;
        mark(spike, bodyTarget);
      }
      for (let i = -2; i <= 2; i++) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), boneMat);
        tooth.position.set(i * 0.095, 1.02, 0.46);
        tooth.rotation.x = Math.PI;
        mark(tooth, headTarget);
      }
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 6, 6), emberMat);
      crown.position.set(0, 1.85, 0);
      crown.rotation.x = Math.PI / 2;
      mark(crown, bodyTarget);
      break;
    }
  }

  // Olhos carmesim em brasa sobre os olhos originais quando disponíveis
  if (handle.eyeL && handle.eyeL.material instanceof THREE.MeshStandardMaterial) {
    handle.eyeL.material.emissive.setHex(0xff1a2e);
    handle.eyeL.material.emissiveIntensity = 1.6;
  }
  if (handle.eyeR && handle.eyeR.material instanceof THREE.MeshStandardMaterial) {
    handle.eyeR.material.emissive.setHex(0xff1a2e);
    handle.eyeR.material.emissiveIntensity = 1.6;
  }

  if (root.children.length > 0) {
    mark(root, handle.group);
  }
}

/** Remove todas as peças Nightmare e restaura materiais originais para Noites 1–5. */
export function removeNightmareVariant(handle: CharacterModelHandle): void {
  const toRemove: THREE.Object3D[] = [];
  handle.group.traverse((obj) => {
    if (obj.userData?.nightmareAdded || obj.name === OVERLAY_TAG) {
      toRemove.push(obj);
    }
  });
  toRemove.forEach((obj) => {
    obj.parent?.remove(obj);
    obj.traverse((child) => {
      const m = child as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
        else m.material.dispose();
      }
    });
  });

  // Restaura cores/emissives salvos
  handle.group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      if (m instanceof THREE.MeshStandardMaterial && typeof m.userData.__origColorHex === 'number') {
        m.color.setHex(m.userData.__origColorHex);
        m.emissive.setHex(m.userData.__origEmissiveHex);
        m.emissiveIntensity = m.userData.__origEmissiveInt;
        m.roughness = m.userData.__origRoughness;
        delete m.userData.__origColorHex;
        delete m.userData.__origEmissiveHex;
        delete m.userData.__origEmissiveInt;
        delete m.userData.__origRoughness;
      }
    });
  });
}
