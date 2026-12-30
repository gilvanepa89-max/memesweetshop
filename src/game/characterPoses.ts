/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { applyMateoPose, CharacterModelHandle } from './models';
import { SecretModelHandle } from './secretModels';
import { CharacterId, MateoAnimMode, SecretCharacterId } from './types';
import { GATOLA_IMAGE_URL } from './audioCatalog';

export interface PoseDef {
  id: string;
  label: string;
}

export const OFFICIAL_CHARACTER_POSES: Record<CharacterId, PoseDef[]> = {
  [CharacterId.MATEO_O_ALGO]: [
    { id: 'idle_stare', label: 'Observar' },
    { id: 'walk', label: 'Caminhar' },
    { id: 'steal_keys', label: 'Roubar Chave' },
    { id: 'hide_object', label: 'Esconder' },
    { id: 'spotted', label: 'Descoberto' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.LIXEIRA_FREDDY]: [
    { id: 'idle', label: 'Observar' },
    { id: 'ally', label: 'Aliado' },
    { id: 'shout', label: 'Gritar!' },
    { id: 'shake', label: 'Tremor' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.SKIBIDI_TOILET]: [
    { id: 'idle', label: 'Espreitar' },
    { id: 'sing', label: 'Cantar' },
    { id: 'telegraph', label: 'Ameaça' },
    { id: 'flush', label: 'Descarga' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.GRIMACE]: [
    { id: 'idle', label: 'Observar' },
    { id: 'stomp', label: 'Passos' },
    { id: 'shake_lure', label: 'Chamar' },
    { id: 'enraged', label: 'Vazio Roxo' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.STRAWBERRY_ELEPHANT]: [
    { id: 'idle', label: 'Observar' },
    { id: 'walk', label: 'Marcha' },
    { id: 'trumpet', label: 'Trombete' },
    { id: 'hurt', label: 'Recuo' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.GEGAGEDIGEDAGEDAGO]: [
    { id: 'idle', label: 'Disfarce' },
    { id: 'wobble', label: 'Dancinha' },
    { id: 'spin', label: 'Girar' },
    { id: 'peek', label: 'Espiar' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.OIIAIOIIIAI]: [
    { id: 'idle', label: 'Normal' },
    { id: 'walk', label: 'Andar' },
    { id: 'spin_slow', label: 'Giro Leve' },
    { id: 'spin_fast', label: 'OIIA Turbo' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.SMURF_CAT]: [
    { id: 'idle', label: 'Observar' },
    { id: 'march', label: 'Caminhar' },
    { id: 'camera_peek', label: 'Na Câmera' },
    { id: 'crystal', label: 'Cajado' },
    { id: 'jumpscare', label: 'Susto' },
  ],
  [CharacterId.MEOWL]: [
    { id: 'idle', label: 'Calmo' },
    { id: 'flap', label: 'Bater Asas' },
    { id: 'hungry', label: 'Com Fome' },
    { id: 'angry', label: 'Irritado' },
    { id: 'jumpscare', label: 'Susto' },
  ],
};

export const SECRET_CHARACTER_POSES: PoseDef[] = [
  { id: 'idle', label: 'Observar' },
  { id: 'walk', label: 'Passinhos' },
  { id: 'special', label: 'Especial' },
  { id: 'jumpscare', label: 'Susto' },
];

export const SECRET_CHARACTER_ORDER: SecretCharacterId[] = [
  'troll_face',
  'cara_virando_po',
  'nyan_cat',
  'doge',
  'pepe_frog',
  'cheems',
  'big_knuckles',
  'gatola_cartola',
];

export const SECRET_CHARACTER_INFO: Record<
  SecretCharacterId,
  { name: string; role: string; description: string; image: string }
> = {
  troll_face: {
    name: 'Troll Face',
    role: 'Encontro Secreto',
    description: 'Figura monocromática de sorriso exagerado que observa da escuridão. Ilumine-o sem desviar o olhar para dissipá-lo.',
    image: '/assets/aistudio/image_738134d6.png',
  },
  cara_virando_po: {
    name: 'Cara Virando Pó',
    role: 'Presença Rara',
    description: 'Criatura pálida gritando em meio a cinzas. Quando surgir, fique imóvel e apague a lanterna até ela se desfazer.',
    image: '/assets/aistudio/image_c1d4dc9b.png',
  },
  nyan_cat: {
    name: 'Nyan Cat',
    role: 'Visitante Colorido',
    description: 'Atravessa as alturas deixando um rastro de arco-íris e estrelas. Avistá-lo traz alívio no meio da madrugada.',
    image: '/assets/aistudio/image_6c77873d.png',
  },
  doge: {
    name: 'Doge',
    role: 'Aliado Raro',
    description: 'Observa tudo em silêncio com olhar desconfiado. Aproxime-se e interaja com [E] para recuperar a calma.',
    image: '/assets/aistudio/image_fbecab26.png',
  },
  pepe_frog: {
    name: 'Pepe the Frog',
    role: 'Visita Melancolia',
    description: 'Sapo cabisbaixo encontrado nos cantos da loja. Consolá-lo com [E] reduz a tensão da noite.',
    image: '/assets/aistudio/image_4f791464.png',
  },
  cheems: {
    name: 'Cheems',
    role: 'Visita Sonolenta',
    description: 'Shiba tranquilo que aparece de surpresa e oferece um lanche extra se você cumprimentá-lo com [E].',
    image: '/assets/aistudio/image_8ca05b5d.png',
  },
  big_knuckles: {
    name: 'Big Knuckles',
    role: 'Encontro Apressado',
    description: 'Ecoa cliques pelos corredores procurando o caminho. Responda rápido com [E] antes que esbarre em você.',
    image: '/assets/aistudio/image_95c276c1.png',
  },
  gatola_cartola: {
    name: 'Gatola da Cartola',
    role: 'Chefão Final · 8º Secreto',
    description: 'Arrancado de um desenho inocente e aprisionado no pesadelo das 6:00 AM. O prêmio é sua vida — e o mestre mandou não fugir.',
    image: GATOLA_IMAGE_URL,
  },
};

function resetBaseTransform(h: CharacterModelHandle): void {
  h.group.position.set(0, 0, 0);
  h.group.rotation.set(0, 0, 0);
  h.group.scale.set(1, 1, 1);
  if (h.body) {
    h.body.position.set(0, 0, 0);
    h.body.rotation.set(0, 0, 0);
    h.body.scale.set(1, 1, 1);
  }
  if (h.extra) {
    h.extra.rotation.x = 0;
    h.extra.rotation.z = 0;
  }
  if (h.jaw) {
    h.jaw.rotation.set(0, 0, 0);
  }
}

/** Aplica poses/animações expressivas para TODOS os 9 personagens oficiais na galeria e no jogo. */
export function applyOfficialPose(
  id: CharacterId,
  handle: CharacterModelHandle,
  pose: string,
  elapsed: number
): void {
  if (id === CharacterId.MATEO_O_ALGO) {
    applyMateoPose(handle, (pose as MateoAnimMode) || 'idle_stare', elapsed);
    return;
  }

  resetBaseTransform(handle);

  switch (id) {
    case CharacterId.LIXEIRA_FREDDY: {
      if (pose === 'ally') {
        if (handle.head) handle.head.rotation.y = Math.sin(elapsed * 2.4) * 0.25;
        if (handle.body) handle.body.position.y = Math.abs(Math.sin(elapsed * 3.8)) * 0.06;
        if (handle.extra) handle.extra.rotation.z = Math.sin(elapsed * 3.8) * 0.08;
      } else if (pose === 'shout') {
        if (handle.body) {
          handle.body.scale.set(1.06, 0.94 + Math.abs(Math.sin(elapsed * 14)) * 0.14, 1.06);
          handle.body.position.y = Math.abs(Math.sin(elapsed * 14)) * 0.08;
        }
        if (handle.head) handle.head.rotation.x = -0.25 + Math.sin(elapsed * 20) * 0.1;
        if (handle.jaw) handle.jaw.rotation.x = 0.25 + Math.abs(Math.sin(elapsed * 18)) * 0.35;
      } else if (pose === 'shake') {
        handle.group.position.x = Math.sin(elapsed * 28) * 0.04;
        if (handle.head) handle.head.rotation.z = Math.sin(elapsed * 24) * 0.14;
      } else if (pose === 'jumpscare') {
        handle.group.position.set(Math.sin(elapsed * 35) * 0.05, 0.12 + Math.abs(Math.sin(elapsed * 18)) * 0.08, 0.28);
        if (handle.head) handle.head.rotation.x = -0.35;
        if (handle.jaw) handle.jaw.rotation.x = 0.55;
      } else {
        if (handle.head) handle.head.rotation.y = Math.sin(elapsed * 1.4) * 0.14;
        if (handle.body) handle.body.scale.y = 1 + Math.sin(elapsed * 2.1) * 0.025;
      }
      break;
    }

    case CharacterId.SKIBIDI_TOILET: {
      if (pose === 'sing') {
        if (handle.head) {
          handle.head.position.y = 0.96 + Math.abs(Math.sin(elapsed * 8.5)) * 0.12;
          handle.head.rotation.y = Math.sin(elapsed * 5.2) * 0.34;
          handle.head.rotation.z = Math.sin(elapsed * 6.5) * 0.12;
        }
        if (handle.jaw) handle.jaw.rotation.x = 0.1 + Math.abs(Math.sin(elapsed * 11)) * 0.28;
      } else if (pose === 'telegraph') {
        handle.group.rotation.x = 0.16;
        if (handle.head) {
          handle.head.position.y = 0.92 + Math.sin(elapsed * 16) * 0.03;
          handle.head.rotation.z = Math.sin(elapsed * 22) * 0.15;
        }
        if (handle.jaw) handle.jaw.rotation.x = 0.32;
      } else if (pose === 'flush') {
        handle.group.rotation.y = elapsed * 5.5;
        if (handle.head) handle.head.position.y = 0.85 + Math.sin(elapsed * 12) * 0.08;
      } else if (pose === 'jumpscare') {
        handle.group.position.set(Math.sin(elapsed * 42) * 0.05, 0.08, 0.3);
        if (handle.head) {
          handle.head.position.y = 1.05;
          handle.head.rotation.x = 0.22;
          handle.head.rotation.z = Math.sin(elapsed * 30) * 0.16;
        }
        if (handle.jaw) handle.jaw.rotation.x = 0.48;
      } else {
        if (handle.head) {
          handle.head.rotation.y = Math.sin(elapsed * 3.8) * 0.22;
          handle.head.position.y = 0.96 + Math.sin(elapsed * 5.2) * 0.04;
        }
        if (handle.jaw) handle.jaw.rotation.x = Math.abs(Math.sin(elapsed * 6.5)) * 0.16;
      }
      break;
    }

    case CharacterId.GRIMACE: {
      if (pose === 'stomp') {
        handle.group.position.y = Math.abs(Math.sin(elapsed * 5.4)) * 0.12;
        handle.group.rotation.z = Math.sin(elapsed * 2.7) * 0.08;
        if (handle.armL && handle.armR) {
          handle.armL.rotation.x = Math.sin(elapsed * 5.4) * 0.42;
          handle.armR.rotation.x = -Math.sin(elapsed * 5.4) * 0.42;
        }
      } else if (pose === 'shake_lure') {
        if (handle.extra) handle.extra.rotation.z = Math.sin(elapsed * 6.5) * 0.35;
        if (handle.armR) handle.armR.rotation.x = -0.6 + Math.sin(elapsed * 4.5) * 0.22;
        if (handle.head) handle.head.rotation.z = Math.sin(elapsed * 2.8) * 0.12;
      } else if (pose === 'enraged') {
        handle.group.scale.set(1.08, 1.08 + Math.sin(elapsed * 12) * 0.04, 1.08);
        handle.group.position.x = Math.sin(elapsed * 30) * 0.03;
        if (handle.armL && handle.armR) {
          handle.armL.rotation.x = -0.85;
          handle.armR.rotation.x = -0.85;
        }
      } else if (pose === 'jumpscare') {
        handle.group.position.set(Math.sin(elapsed * 36) * 0.06, 0.1, 0.32);
        handle.group.scale.setScalar(1.12);
        if (handle.jaw) handle.jaw.rotation.x = 0.45;
      } else {
        if (handle.body) handle.body.position.y = Math.sin(elapsed * 2.0) * 0.04;
        if (handle.extra) handle.extra.rotation.z = Math.sin(elapsed * 3.0) * 0.2;
      }
      break;
    }

    case CharacterId.STRAWBERRY_ELEPHANT: {
      if (pose === 'walk') {
        handle.group.position.y = Math.abs(Math.sin(elapsed * 5.0)) * 0.09;
        handle.group.rotation.z = Math.sin(elapsed * 2.5) * 0.06;
        if (handle.legL && handle.legR) {
          handle.legL.rotation.x = Math.sin(elapsed * 5.0) * 0.32;
          handle.legR.rotation.x = -Math.sin(elapsed * 5.0) * 0.32;
        }
        if (handle.extra) handle.extra.rotation.x = Math.sin(elapsed * 5.0) * 0.18;
      } else if (pose === 'trumpet') {
        if (handle.head) {
          handle.head.position.y = 1.38 + Math.sin(elapsed * 10) * 0.05;
          handle.head.rotation.x = -0.28;
        }
        if (handle.extra) handle.extra.rotation.x = -0.55 + Math.sin(elapsed * 12) * 0.14;
        if (handle.earL && handle.earR) {
          const flap = Math.sin(elapsed * 8) * 0.28;
          handle.earL.rotation.y = Math.PI + 0.52 + flap;
          handle.earR.rotation.y = -0.52 - flap;
        }
      } else if (pose === 'hurt') {
        handle.group.rotation.x = -0.18;
        handle.group.position.x = Math.sin(elapsed * 28) * 0.05;
        if (handle.head) handle.head.rotation.z = Math.sin(elapsed * 18) * 0.15;
      } else if (pose === 'jumpscare') {
        handle.group.position.set(Math.sin(elapsed * 40) * 0.06, 0.08, 0.34);
        if (handle.extra) handle.extra.rotation.x = -0.7;
        if (handle.earL && handle.earR) {
          handle.earL.rotation.y = Math.PI + 0.9;
          handle.earR.rotation.y = -0.9;
        }
      } else {
        if (handle.head) handle.head.position.y = 1.32 + Math.sin(elapsed * 2.0) * 0.04;
        if (handle.extra) handle.extra.rotation.x = Math.sin(elapsed * 1.9) * 0.12;
        if (handle.earL && handle.earR) {
          const flap = Math.sin(elapsed * 1.8) * 0.15;
          handle.earL.rotation.y = Math.PI + 0.52 + flap;
          handle.earR.rotation.y = -0.52 - flap;
        }
      }
      break;
    }

    case CharacterId.GEGAGEDIGEDAGEDAGO: {
      if (pose === 'wobble') {
        if (handle.body) {
          handle.body.position.y = Math.abs(Math.sin(elapsed * 8.2)) * 0.14;
          handle.body.rotation.z = Math.sin(elapsed * 4.1) * 0.28;
        }
      } else if (pose === 'spin') {
        handle.group.rotation.y = elapsed * 5.2;
        handle.group.position.y = Math.abs(Math.sin(elapsed * 6.0)) * 0.1;
      } else if (pose === 'peek') {
        if (handle.body) {
          handle.body.rotation.x = 0.22;
          handle.body.rotation.y = Math.sin(elapsed * 2.6) * 0.45;
        }
      } else if (pose === 'jumpscare') {
        handle.group.position.set(Math.sin(elapsed * 38) * 0.06, 0.16, 0.36);
        handle.group.scale.setScalar(1.22);
        if (handle.body) handle.body.rotation.z = Math.sin(elapsed * 28) * 0.22;
      } else {
        if (handle.body) activeIdleNugget(handle.body, elapsed);
      }
      break;
    }

    case CharacterId.OIIAIOIIIAI: {
      if (pose === 'walk') {
        handle.group.position.y = Math.abs(Math.sin(elapsed * 6.5)) * 0.08;
        handle.group.rotation.z = Math.sin(elapsed * 3.2) * 0.08;
      } else if (pose === 'spin_slow') {
        handle.group.rotation.y = elapsed * 4.0;
      } else if (pose === 'spin_fast') {
        handle.group.rotation.y = elapsed * 18.0;
        handle.group.position.y = Math.abs(Math.sin(elapsed * 12)) * 0.09;
      } else if (pose === 'jumpscare') {
        handle.group.rotation.y = elapsed * 24.0;
        handle.group.position.set(Math.sin(elapsed * 40) * 0.06, 0.14, 0.35);
      } else {
        handle.group.position.y = Math.abs(Math.sin(elapsed * 3.0)) * 0.04;
      }
      break;
    }

    case CharacterId.SMURF_CAT: {
      if (pose === 'march') {
        handle.group.position.y = Math.abs(Math.sin(elapsed * 6.2)) * 0.08;
        if (handle.armL && handle.armR) {
          handle.armL.rotation.x = Math.sin(elapsed * 6.2) * 0.42;
          handle.armR.rotation.x = -Math.sin(elapsed * 6.2) * 0.42;
        }
        if (handle.extra) handle.extra.rotation.z = Math.sin(elapsed * 6.2) * 0.25;
      } else if (pose === 'camera_peek') {
        if (handle.head) handle.head.rotation.z = 0.24 + Math.sin(elapsed * 2.2) * 0.06;
        handle.group.position.x = Math.sin(elapsed * 1.4) * 0.18;
      } else if (pose === 'crystal') {
        if (handle.extra) handle.extra.rotation.z = Math.sin(elapsed * 7.5) * 0.42;
        if (handle.armR) handle.armR.rotation.x = -0.7;
      } else if (pose === 'jumpscare') {
        handle.group.position.set(Math.sin(elapsed * 38) * 0.05, 0.14, 0.34);
        if (handle.head) handle.head.rotation.z = Math.sin(elapsed * 26) * 0.22;
      } else {
        if (handle.head) handle.head.rotation.z = Math.sin(elapsed * 2.2) * 0.09;
        if (handle.extra) handle.extra.rotation.z = Math.sin(elapsed * 3.0) * 0.2;
      }
      break;
    }

    case CharacterId.MEOWL: {
      if (pose === 'flap') {
        handle.group.position.y = 0.1 + Math.abs(Math.sin(elapsed * 7.5)) * 0.14;
        if (handle.armL && handle.armR) {
          const flap = Math.sin(elapsed * 11) * 0.45;
          handle.armL.rotation.z = 0.2 + flap;
          handle.armR.rotation.z = -0.2 - flap;
        }
      } else if (pose === 'hungry') {
        if (handle.head) {
          handle.head.rotation.x = 0.22;
          handle.head.rotation.y = Math.sin(elapsed * 3.5) * 0.3;
        }
      } else if (pose === 'angry') {
        handle.group.position.x = Math.sin(elapsed * 24) * 0.03;
        if (handle.armL && handle.armR) {
          handle.armL.rotation.z = 0.48 + Math.sin(elapsed * 16) * 0.16;
          handle.armR.rotation.z = -0.48 - Math.sin(elapsed * 16) * 0.16;
        }
      } else if (pose === 'jumpscare') {
        handle.group.position.set(Math.sin(elapsed * 38) * 0.06, 0.18, 0.34);
        if (handle.armL && handle.armR) {
          handle.armL.rotation.z = 0.68;
          handle.armR.rotation.z = -0.68;
        }
      } else {
        if (handle.head) handle.head.rotation.y = Math.sin(elapsed * 1.4) * 0.22;
        if (handle.armL && handle.armR) {
          const flap = Math.sin(elapsed * 3.2) * 0.12;
          handle.armL.rotation.z = 0.08 + flap;
          handle.armR.rotation.z = -0.08 - flap;
        }
      }
      break;
    }
  }
}

function activeIdleNugget(body: THREE.Object3D, elapsed: number): void {
  body.rotation.y = Math.sin(elapsed * 2.6) * 0.22;
}

/** Aplica poses/passinhos nos modelos secretos revelados na galeria. */
export function applySecretPose(
  id: SecretCharacterId,
  handle: SecretModelHandle,
  pose: string,
  elapsed: number,
  lockedSilhouette: boolean
): void {
  handle.group.position.set(0, 0, 0);
  handle.group.rotation.set(0, 0, 0);
  handle.group.scale.set(1, 1, 1);

  if (lockedSilhouette) {
    // Mantém apenas respiração sutil em silhueta escura sem revelar detalhes
    handle.body.position.y = id === 'nyan_cat' ? 1.05 + Math.sin(elapsed * 1.5) * 0.04 : Math.sin(elapsed * 1.4) * 0.02;
    return;
  }

  handle.updateAnim(elapsed, pose === 'special' || pose === 'jumpscare' ? 1 : 0.45);
  if (id === 'cara_virando_po' && handle.setDissolve) {
    handle.setDissolve(pose === 'special' ? 0.35 + Math.sin(elapsed * 2.5) * 0.2 : 0.08, elapsed);
  }
  if (pose === 'walk') {
    handle.group.position.y = Math.abs(Math.sin(elapsed * 7.2)) * 0.11;
    handle.group.rotation.z = Math.sin(elapsed * 3.6) * 0.1;
  } else if (pose === 'special') {
    handle.group.rotation.y = Math.sin(elapsed * 3.0) * 0.5;
    if (id === 'troll_face' || id === 'big_knuckles') {
      handle.group.scale.setScalar(1.06 + Math.sin(elapsed * 10) * 0.04);
    }
  } else if (pose === 'jumpscare') {
    handle.group.position.set(Math.sin(elapsed * 38) * 0.06, 0.12, 0.34);
    handle.group.scale.setScalar(1.16);
  }
}

/** Converte um modelo 3D em silhueta preta pura sobre fundo escuro (ZERO detalhes faciais revelados!). */
export function applySilhouetteMask(root: THREE.Object3D): void {
  const silhouetteMat = new THREE.MeshBasicMaterial({
    color: 0x050508,
    side: THREE.FrontSide,
  });
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.material = silhouetteMat;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
    }
    if ((obj as THREE.Points).isPoints) {
      obj.visible = false;
    }
  });
}
