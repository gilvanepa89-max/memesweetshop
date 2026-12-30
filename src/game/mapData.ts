/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ApparitionSpotDef,
  CameraDef,
  DoorDef,
  InteractableDef,
  RoomDef,
  RoomId,
  StorageContainerDef,
  Vec3Tuple,
} from './types';

export const MATEO_CLUE_NAME = 'Crachá NASA do Mateo O. Algo';

/**
 * MAPA PROVISÓRIO RECONSTRUÍDO — LOJA DE DOCES ASSOMBRADA (MULTI-ROTA / ANTI-SOFTLOCK).
 *
 * Toda a arquitetura, conexões, portas, câmeras, pontos de Smurf Cat e spawns
 * ficam isolados aqui para facilitar a substituição futura pelo desenho definitivo.
 */

export const PROVISIONAL_MAP_VERSION = 'provisional-v2-candyshop';

export const PLAYER_SPAWN: { position: Vec3Tuple; yaw: number; pitch: number } = {
  position: { x: 0, y: 1.62, z: 1.9 },
  yaw: 0, // Olhando para -Z: cama/estação central à frente, janelas laterais à esq. e dir.
  pitch: -0.04,
};

/**
 * Planta lógica (todas as salas encostadas sem frestas nem paredes invisíveis):
 *
 *                        [ Escritório ] (-4..4, -3.5..3.5)
 *  [ Cozinha ]           [ Salão / Loja ]            [ Banheiro ]
 *  (-13..-6.5, 3.5..11.5)(-6.5..6.5, 3.5..11.5)      (6.5..12.2, 3.5..11.5)
 *  [------ Corredor de Serviço (-13..12.2, 11.5..14.3) ------]
 *  [ Quarto Meowl ]      [ Depósito ]        [ Quarto do Mateo ]
 *  (-10..-2.5, 14.3..20.5)(-2.5..5.0, 14.3..20.5)(5.0..12.2, 14.3..20.5)
 *
 *  Múltiplas conexões! Cozinha <-> Corredor, Banheiro <-> Corredor,
 *  Salão <-> Corredor (duas saídas!), garantindo que Mateo O. Algo
 *  NUNCA consiga trancar todas as rotas importantes!
 */
export const ROOMS: RoomDef[] = [
  {
    id: 'office',
    name: 'Escritório',
    shortLabel: 'ESCRITÓRIO',
    minX: -4.0,
    maxX: 4.0,
    minZ: -3.5,
    maxZ: 3.5,
    height: 3.3,
    floorColor: 0x3f2e28,
    wallColor: 0x523c42,
    ceilingColor: 0x221b1e,
    lightColor: 0xffd19e,
    lightIntensity: 1.45,
    floorStyle: 'wood',
    wallStyle: 'office_wood',
  },
  {
    id: 'hall',
    name: 'Salão da Doceria',
    shortLabel: 'LOJA / SALÃO',
    minX: -6.5,
    maxX: 6.5,
    minZ: 3.5,
    maxZ: 11.5,
    height: 3.6,
    floorColor: 0x3d333c,
    wallColor: 0x5a404f,
    ceilingColor: 0x201a22,
    lightColor: 0xffd9be,
    lightIntensity: 1.35,
    floorStyle: 'checker',
    wallStyle: 'pastel_stripe',
  },
  {
    id: 'kitchen',
    name: 'Cozinha e Máquinas',
    shortLabel: 'COZINHA',
    minX: -13.0,
    maxX: -6.5,
    minZ: 3.5,
    maxZ: 11.5,
    height: 3.3,
    floorColor: 0x485059,
    wallColor: 0x5b646f,
    ceilingColor: 0x20252c,
    lightColor: 0xdff5ff,
    lightIntensity: 1.5,
    floorStyle: 'tile',
    wallStyle: 'tile',
  },
  {
    id: 'bathroom',
    name: 'Banheiro',
    shortLabel: 'BANHEIRO',
    minX: 6.5,
    maxX: 12.2,
    minZ: 3.5,
    maxZ: 11.5,
    height: 3.1,
    floorColor: 0x3e4c56,
    wallColor: 0x4f616d,
    ceilingColor: 0x1c242b,
    lightColor: 0xc2ecfa,
    lightIntensity: 1.35,
    floorStyle: 'tile',
    wallStyle: 'tile',
  },
  {
    id: 'corridor',
    name: 'Corredor de Serviço',
    shortLabel: 'CORREDOR',
    minX: -13.0,
    maxX: 12.2,
    minZ: 11.5,
    maxZ: 14.3,
    height: 3.1,
    floorColor: 0x353136,
    wallColor: 0x463d42,
    ceilingColor: 0x1b191d,
    lightColor: 0xffc694,
    lightIntensity: 1.0,
    floorStyle: 'concrete',
    wallStyle: 'pastel_stripe',
  },
  {
    id: 'meowl_room',
    name: 'Quarto do Meowl',
    shortLabel: 'MEOWL',
    minX: -10.0,
    maxX: -2.5,
    minZ: 14.3,
    maxZ: 20.5,
    height: 3.2,
    floorColor: 0x4a382b,
    wallColor: 0x8f7a62,
    ceilingColor: 0x261e18,
    lightColor: 0xffd39c,
    lightIntensity: 1.3,
    floorStyle: 'wood',
    wallStyle: 'forest',
  },
  {
    id: 'storage',
    name: 'Depósito',
    shortLabel: 'DEPÓSITO',
    minX: -2.5,
    maxX: 5.0,
    minZ: 14.3,
    maxZ: 20.5,
    height: 3.3,
    floorColor: 0x32343a,
    wallColor: 0x404248,
    ceilingColor: 0x181a1f,
    lightColor: 0xe6d4a8,
    lightIntensity: 1.1,
    floorStyle: 'concrete',
    wallStyle: 'concrete',
  },
  {
    id: 'mateo_room',
    name: 'Quarto do Mateo',
    shortLabel: 'MATEO',
    minX: 5.0,
    maxX: 12.2,
    minZ: 14.3,
    maxZ: 20.5,
    height: 3.1,
    floorColor: 0x2d3038,
    wallColor: 0x343947,
    ceilingColor: 0x14171f,
    lightColor: 0x9fc3ff,
    lightIntensity: 1.05,
    floorStyle: 'concrete',
    wallStyle: 'concrete',
  },
  {
    id: 'grimace_void',
    name: '???',
    shortLabel: '???',
    minX: 40.0,
    maxX: 52.0,
    minZ: 40.0,
    maxZ: 52.0,
    height: 5.5,
    floorColor: 0x280c3f,
    wallColor: 0x3b125c,
    ceilingColor: 0x140522,
    lightColor: 0xc084fc,
    lightIntensity: 2.1,
    floorStyle: 'void',
    wallStyle: 'void',
  },
];

export const ROOM_ADJACENCY: Record<RoomId, RoomId[]> = {
  office: ['hall'],
  hall: ['office', 'kitchen', 'bathroom', 'corridor'],
  kitchen: ['hall', 'corridor'],
  bathroom: ['hall', 'corridor'],
  corridor: ['hall', 'kitchen', 'bathroom', 'meowl_room', 'storage', 'mateo_room'],
  meowl_room: ['corridor'],
  storage: ['corridor'],
  mateo_room: ['corridor'],
  grimace_void: [],
};

export const DOORS: DoorDef[] = [
  {
    id: 'door_office',
    label: 'Porta do Escritório',
    roomA: 'office',
    roomB: 'hall',
    position: { x: 0, y: 0, z: 3.5 },
    rotationY: 0,
    width: 2.0,
    height: 2.45,
    alwaysPassableBackup: true,
  },
  {
    id: 'door_kitchen',
    label: 'Porta da Cozinha',
    roomA: 'hall',
    roomB: 'kitchen',
    position: { x: -6.5, y: 0, z: 7.5 },
    rotationY: Math.PI / 2,
    width: 2.0,
    height: 2.45,
  },
  {
    id: 'door_bathroom',
    label: 'Porta do Banheiro',
    roomA: 'hall',
    roomB: 'bathroom',
    position: { x: 6.5, y: 0, z: 7.5 },
    rotationY: Math.PI / 2,
    width: 2.0,
    height: 2.45,
  },
  {
    id: 'door_corridor_west',
    label: 'Passagem Oeste (Salão)',
    roomA: 'hall',
    roomB: 'corridor',
    position: { x: -3.2, y: 0, z: 11.5 },
    rotationY: 0,
    width: 2.0,
    height: 2.45,
    alwaysPassableBackup: true,
  },
  {
    id: 'door_corridor_east',
    label: 'Passagem Leste (Salão)',
    roomA: 'hall',
    roomB: 'corridor',
    position: { x: 3.2, y: 0, z: 11.5 },
    rotationY: 0,
    width: 2.0,
    height: 2.45,
  },
  {
    id: 'door_kitchen_corridor',
    label: 'Saída de Serviço (Cozinha)',
    roomA: 'kitchen',
    roomB: 'corridor',
    position: { x: -9.6, y: 0, z: 11.5 },
    rotationY: 0,
    width: 1.9,
    height: 2.4,
  },
  {
    id: 'door_meowl',
    label: 'Porta do Meowl',
    roomA: 'corridor',
    roomB: 'meowl_room',
    position: { x: -6.2, y: 0, z: 14.3 },
    rotationY: 0,
    width: 2.0,
    height: 2.45,
  },
  {
    id: 'door_storage',
    label: 'Porta do Depósito',
    roomA: 'corridor',
    roomB: 'storage',
    position: { x: 1.25, y: 0, z: 14.3 },
    rotationY: 0,
    width: 2.0,
    height: 2.45,
  },
  {
    id: 'door_mateo',
    label: 'Porta do Mateo',
    roomA: 'corridor',
    roomB: 'mateo_room',
    position: { x: 8.6, y: 0, z: 14.3 },
    rotationY: 0,
    width: 2.0,
    height: 2.45,
  },
];

export const CAMERAS: CameraDef[] = [
  {
    id: 'cam_office',
    label: 'CAM 01 · Escritório',
    room: 'office',
    position: { x: 3.45, y: 2.8, z: 2.95 },
    lookAt: { x: -0.4, y: 1.0, z: -1.6 },
    fov: 62,
    smurfSpot: { x: -2.4, y: 0, z: -0.6 },
  },
  {
    id: 'cam_hall',
    label: 'CAM 02 · Salão',
    room: 'hall',
    position: { x: 5.75, y: 3.05, z: 4.15 },
    lookAt: { x: -0.6, y: 1.1, z: 8.4 },
    fov: 65,
    smurfSpot: { x: 2.4, y: 0, z: 9.8 },
  },
  {
    id: 'cam_kitchen',
    label: 'CAM 03 · Cozinha',
    room: 'kitchen',
    position: { x: -7.1, y: 2.8, z: 4.15 },
    lookAt: { x: -11.4, y: 1.1, z: 8.2 },
    fov: 64,
    smurfSpot: { x: -9.6, y: 0, z: 9.8 },
  },
  {
    id: 'cam_bathroom',
    label: 'CAM 04 · Banheiro',
    room: 'bathroom',
    position: { x: 7.1, y: 2.65, z: 4.1 },
    lookAt: { x: 10.6, y: 0.95, z: 7.8 },
    fov: 64,
    smurfSpot: { x: 8.8, y: 0, z: 9.7 },
  },
  {
    id: 'cam_corridor',
    label: 'CAM 05 · Corredor',
    room: 'corridor',
    position: { x: -11.9, y: 2.6, z: 12.85 },
    lookAt: { x: 2.5, y: 1.05, z: 12.9 },
    fov: 66,
    smurfSpot: { x: -4.2, y: 0, z: 12.85 },
  },
  {
    id: 'cam_meowl',
    label: 'CAM 06 · Meowl',
    room: 'meowl_room',
    position: { x: -3.2, y: 2.7, z: 14.9 },
    lookAt: { x: -6.4, y: 1.05, z: 18.2 },
    fov: 62,
    smurfSpot: { x: -4.4, y: 0, z: 17.6 },
  },
  {
    id: 'cam_storage',
    label: 'CAM 07 · Depósito',
    room: 'storage',
    position: { x: -1.8, y: 2.75, z: 14.9 },
    lookAt: { x: 2.4, y: 1.05, z: 18.0 },
    fov: 64,
    smurfSpot: { x: 1.3, y: 0, z: 17.8 },
  },
  {
    id: 'cam_mateo',
    label: 'CAM 08 · Mateo',
    room: 'mateo_room',
    position: { x: 5.7, y: 2.65, z: 14.9 },
    lookAt: { x: 9.2, y: 1.1, z: 18.1 },
    fov: 64,
    smurfSpot: { x: 7.4, y: 0, z: 18.6 },
  },
];

export const INTERACTABLES: InteractableDef[] = [
  {
    id: 'bed_station',
    kind: 'bed_station',
    label: 'Estação Principal (Abrigo)',
    room: 'office',
    position: { x: 0, y: 0.75, z: -2.0 },
    radius: 2.5,
  },
  {
    id: 'nugget_machine',
    kind: 'nugget_machine',
    label: 'Máquina de Nuggets',
    room: 'kitchen',
    position: { x: -11.95, y: 1.15, z: 5.2 },
    radius: 2.3,
  },
  {
    id: 'water_dispenser',
    kind: 'water_dispenser',
    label: 'Bebedouro',
    room: 'kitchen',
    position: { x: -11.95, y: 1.15, z: 7.6 },
    radius: 2.2,
  },
  {
    id: 'milkshake_machine',
    kind: 'milkshake_machine',
    label: 'Máquina de Milkshakes',
    room: 'kitchen',
    position: { x: -11.95, y: 1.15, z: 9.9 },
    radius: 2.3,
  },
  {
    id: 'toilet',
    kind: 'toilet',
    label: 'Vaso Sanitário',
    room: 'bathroom',
    position: { x: 11.1, y: 0.75, z: 7.2 },
    radius: 2.3,
  },
  {
    id: 'meowl_bowl',
    kind: 'meowl_bowl',
    label: 'Alimentar Meowl (Nuggets)',
    room: 'meowl_room',
    position: { x: -6.25, y: 0.35, z: 17.4 },
    radius: 2.5,
  },
  {
    id: 'lixeira_freddy',
    kind: 'lixeira_freddy',
    label: 'Lixeira Freddy Fazbear',
    room: 'hall',
    position: { x: -3.9, y: 0.85, z: 5.3 },
    radius: 2.3,
  },
];

/** Pontos onde o lixo pode aparecer durante eventos da Lixeira Freddy. */
export const TRASH_SPAWN_POINTS: { id: string; room: RoomId; position: Vec3Tuple }[] = [
  { id: 'trash_1', room: 'hall', position: { x: 2.6, y: 0, z: 5.4 } },
  { id: 'trash_2', room: 'hall', position: { x: -2.2, y: 0, z: 9.8 } },
  { id: 'trash_3', room: 'kitchen', position: { x: -9.4, y: 0, z: 6.4 } },
  { id: 'trash_4', room: 'corridor', position: { x: -0.6, y: 0, z: 12.9 } },
  { id: 'trash_5', room: 'storage', position: { x: 0.8, y: 0, z: 16.5 } },
  { id: 'trash_6', room: 'office', position: { x: -2.8, y: 0, z: 1.2 } },
];

/** Esconderijos do pé de cabra (para enfrentar Strawberry Elephant). */
export const CROWBAR_SPAWN_POINTS: { room: RoomId; position: Vec3Tuple }[] = [
  { room: 'storage', position: { x: 3.4, y: 0.82, z: 19.2 } },
  { room: 'kitchen', position: { x: -8.0, y: 0.96, z: 10.7 } },
  { room: 'mateo_room', position: { x: 10.9, y: 0.86, z: 19.0 } },
];

/** Locais seguros e alcançáveis onde Mateo O. Algo pode esconder a chave roubada. */
export const KEY_SPAWN_POINTS: { room: RoomId; hint: string; position: Vec3Tuple }[] = [
  { room: 'hall', hint: 'perto do balcão de doces no Salão', position: { x: 4.5, y: 0.95, z: 9.8 } },
  { room: 'kitchen', hint: 'junto às bancadas da Cozinha', position: { x: -9.3, y: 0.95, z: 4.6 } },
  { room: 'corridor', hint: 'no Corredor de Serviço perto da caixa elétrica', position: { x: 5.5, y: 0.95, z: 13.0 } },
  { room: 'bathroom', hint: 'ao lado da pia no Banheiro', position: { x: 8.8, y: 0.95, z: 10.2 } },
  { room: 'storage', hint: 'sobre uma caixa no Depósito', position: { x: 1.25, y: 0.95, z: 18.8 } },
  { room: 'mateo_room', hint: 'na escrivaninha do Quarto do Mateo', position: { x: 9.2, y: 0.95, z: 18.8 } },
];

/** Locais onde Mateo deixa uma pista física (crachá/nota NASA) indicando onde escondeu a chave. */
export const CLUE_SPAWN_POINTS: { room: RoomId; position: Vec3Tuple }[] = [
  { room: 'corridor', position: { x: 0.2, y: 0.12, z: 12.6 } },
  { room: 'hall', position: { x: -1.4, y: 0.12, z: 10.2 } },
  { room: 'office', position: { x: 1.9, y: 0.12, z: 2.2 } },
];

/** Waypoints para patrulha e posicionamento de personagens. */
export const WAYPOINTS: Record<RoomId, Vec3Tuple[]> = {
  office: [
    { x: -2.0, y: 0, z: -0.5 },
    { x: 2.2, y: 0, z: -0.5 },
    { x: 0, y: 0, z: 1.0 },
  ],
  hall: [
    { x: 0, y: 0, z: 5.3 },
    { x: -4.1, y: 0, z: 7.5 },
    { x: 4.1, y: 0, z: 7.5 },
    { x: 0, y: 0, z: 10.1 },
  ],
  kitchen: [
    { x: -8.6, y: 0, z: 7.4 },
    { x: -10.2, y: 0, z: 5.6 },
    { x: -10.2, y: 0, z: 9.6 },
  ],
  bathroom: [
    { x: 8.8, y: 0, z: 7.2 },
    { x: 10.4, y: 0, z: 9.4 },
  ],
  corridor: [
    { x: -9.5, y: 0, z: 12.9 },
    { x: -3.2, y: 0, z: 12.9 },
    { x: 1.25, y: 0, z: 12.9 },
    { x: 8.2, y: 0, z: 12.9 },
  ],
  meowl_room: [
    { x: -6.25, y: 0, z: 18.7 },
    { x: -6.25, y: 0, z: 16.4 },
  ],
  storage: [
    { x: 1.25, y: 0, z: 17.4 },
    { x: 2.8, y: 0, z: 16.0 },
    { x: -0.4, y: 0, z: 18.6 },
  ],
  mateo_room: [
    { x: 8.6, y: 0, z: 17.2 },
    { x: 10.2, y: 0, z: 16.4 },
  ],
  grimace_void: [{ x: 46.0, y: 0, z: 43.2 }],
};

export function getRoomAt(x: number, z: number): RoomDef {
  for (const r of ROOMS) {
    if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      return r;
    }
  }
  return ROOMS[0];
}

/**
 * BFS de conectividade para garantir que Mateo O. Algo NUNCA esconda uma chave
 * em uma sala inacessível a partir da sala atual do jogador!
 */
export function getReachableRooms(
  startRoom: RoomId,
  sabotagedDoorIds: Set<string>
): Set<RoomId> {
  const visited = new Set<RoomId>([startRoom]);
  const queue: RoomId[] = [startRoom];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const d of DOORS) {
      if (sabotagedDoorIds.has(d.id)) continue;
      if (d.roomA === curr && !visited.has(d.roomB)) {
        visited.add(d.roomB);
        queue.push(d.roomB);
      } else if (d.roomB === curr && !visited.has(d.roomA)) {
        visited.add(d.roomA);
        queue.push(d.roomA);
      }
    }
  }
  return visited;
}

/** Recipientes vasculháveis dentro do Depósito (suprimentos opcionais, pistas e caixas vazias). */
export const STORAGE_CONTAINERS: StorageContainerDef[] = [
  { id: 'stor_locker_w', label: 'Armário Metálico (Oeste)', kind: 'locker', room: 'storage', position: { x: -1.9, y: 0, z: 15.2 }, rotationY: Math.PI / 2 },
  { id: 'stor_drawer_w', label: 'Gaveteiro de Peças', kind: 'drawer', room: 'storage', position: { x: -1.9, y: 0, z: 19.3 }, rotationY: Math.PI / 2 },
  { id: 'stor_crate_c', label: 'Caixote Lacrado', kind: 'crate', room: 'storage', position: { x: 1.25, y: 0, z: 19.3 }, rotationY: 0 },
  { id: 'stor_box_nw', label: 'Caixa de Suprimentos (A)', kind: 'box', room: 'storage', position: { x: -0.7, y: 0, z: 16.0 }, rotationY: 0.25 },
  { id: 'stor_box_ne', label: 'Caixa de Estoque (B)', kind: 'box', room: 'storage', position: { x: 3.1, y: 0, z: 15.9 }, rotationY: -0.3 },
  { id: 'stor_cabinet_e', label: 'Armário de Estoque (Leste)', kind: 'cabinet', room: 'storage', position: { x: 4.35, y: 0, z: 19.1 }, rotationY: -Math.PI / 2 },
  { id: 'stor_drawer_s', label: 'Gaveta do Balcão Auxiliar', kind: 'drawer', room: 'storage', position: { x: 0.2, y: 0, z: 19.5 }, rotationY: Math.PI },
];

/** Locais dramáticos e escuros para aparições raras da criatura extra (A Aparição). */
export const APPARITION_SPOTS: ApparitionSpotDef[] = [
  { id: 'app_corridor_end_w', label: 'Fim do Corredor Oeste', room: 'corridor', position: { x: -11.4, y: 0, z: 12.9 }, lookTarget: { x: 0, y: 1.5, z: 12.9 }, camId: 'cam_corridor' },
  { id: 'app_corridor_end_e', label: 'Fim do Corredor Leste', room: 'corridor', position: { x: 10.6, y: 0, z: 12.9 }, lookTarget: { x: 0, y: 1.5, z: 12.9 }, camId: 'cam_corridor' },
  { id: 'app_hall_door', label: 'Porta do Salão', room: 'hall', position: { x: 0, y: 0, z: 4.3 }, lookTarget: { x: 0, y: 1.5, z: 0 }, camId: 'cam_hall' },
  { id: 'app_hall_corner', label: 'Sombra do Salão', room: 'hall', position: { x: 4.9, y: 0, z: 10.3 }, lookTarget: { x: 0, y: 1.5, z: 6.5 }, camId: 'cam_hall' },
  { id: 'app_kitchen_door', label: 'Entrada da Cozinha', room: 'kitchen', position: { x: -7.5, y: 0, z: 7.5 }, lookTarget: { x: -11.2, y: 1.5, z: 7.5 }, camId: 'cam_kitchen' },
  { id: 'app_bath_door', label: 'Porta do Banheiro', room: 'bathroom', position: { x: 7.6, y: 0, z: 7.5 }, lookTarget: { x: 10.8, y: 1.5, z: 7.5 }, camId: 'cam_bathroom' },
  { id: 'app_storage_aisle', label: 'Corredor do Depósito', room: 'storage', position: { x: 1.25, y: 0, z: 18.2 }, lookTarget: { x: 1.25, y: 1.5, z: 14.3 }, camId: 'cam_storage' },
  { id: 'app_mateo_shadow', label: 'Quarto do Mateo', room: 'mateo_room', position: { x: 10.8, y: 0, z: 16.2 }, lookTarget: { x: 6.5, y: 1.5, z: 16.2 }, camId: 'cam_mateo' },
];
