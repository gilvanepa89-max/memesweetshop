/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { DOORS, ROOMS, STORAGE_CONTAINERS, TRASH_SPAWN_POINTS } from './mapData';
import { GameTextureSet } from './textures';
import { DoorDef, RoomDef, RoomId } from './types';

export interface WallCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface DoorRuntime {
  def: DoorDef;
  pivot: THREE.Group;
  panelMat: THREE.MeshStandardMaterial;
  indicatorMat: THREE.MeshStandardMaterial;
  open: boolean;
  sabotaged: boolean;
  angle: number;
  collider: WallCollider;
}

export interface BuiltWorld {
  colliders: WallCollider[];
  wallMeshes: THREE.Object3D[];
  doors: Map<string, DoorRuntime>;
  interactMeshes: THREE.Object3D[];
  trashMeshes: Map<string, THREE.Group>;
  crowbarMesh: THREE.Group;
  keyMesh: THREE.Group;
  clueMesh: THREE.Group;
  meowlNuggetsMesh: THREE.Group;
  voidOrbitGroup: THREE.Group;
  storageContainers: Map<string, { group: THREE.Group; lid?: THREE.Object3D; highlightMat: THREE.MeshStandardMaterial; label: string }>;
  ambientDustPoints: THREE.Points;
  ambientLights: THREE.PointLight[];
  bedLampLight: THREE.PointLight;
  bathFlickerLight: THREE.PointLight | null;
  dispose: () => void;
}

const WALL_THICK = 0.22;

function addSegmentWall(
  group: THREE.Group,
  colliders: WallCollider[],
  wallMeshes: THREE.Object3D[],
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  height: number,
  mat: THREE.Material,
  trimMat: THREE.Material | null,
  solidCollider = true,
  yBottom = 0
): void {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return;
  const isHoriz = Math.abs(dx) >= Math.abs(dz);
  const w = isHoriz ? len : WALL_THICK;
  const d = isHoriz ? WALL_THICK : len;
  const h = height - yBottom;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set((x1 + x2) / 2, yBottom + h / 2, (z1 + z2) / 2);
  mesh.receiveShadow = true;
  group.add(mesh);
  wallMeshes.push(mesh);

  // Rodapé e sanca arquitetônica para acabar com aparência de "caixas lisas"!
  if (trimMat && yBottom === 0) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(isHoriz ? len : WALL_THICK + 0.05, 0.16, isHoriz ? WALL_THICK + 0.05 : len), trimMat);
    base.position.set(mesh.position.x, 0.08, mesh.position.z);
    group.add(base);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(isHoriz ? len : WALL_THICK + 0.06, 0.14, isHoriz ? WALL_THICK + 0.06 : len), trimMat);
    crown.position.set(mesh.position.x, height - 0.07, mesh.position.z);
    group.add(crown);
  }

  if (solidCollider && yBottom < 1.5) {
    colliders.push({
      minX: mesh.position.x - w / 2,
      maxX: mesh.position.x + w / 2,
      minZ: mesh.position.z - d / 2,
      maxZ: mesh.position.z + d / 2,
    });
  }
}

/** Constrói uma estante industrial aberta de verdade (postes + prateleiras, NÃO caixa maciça). */
function addOpenRack(
  root: THREE.Group,
  colliders: WallCollider[],
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  steelMat: THREE.Material,
  boxMat: THREE.Material,
  jarColors: number[]
): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const postGeo = new THREE.BoxGeometry(0.06, h, 0.06);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = new THREE.Mesh(postGeo, steelMat);
      p.position.set(sx * (w / 2 - 0.04), h / 2, sz * (d / 2 - 0.04));
      g.add(p);
    }
  }
  const plankGeo = new THREE.BoxGeometry(w, 0.05, d);
  const levels = [0.22, 0.85, 1.48, 2.1];
  levels.forEach((ly, li) => {
    const plank = new THREE.Mesh(plankGeo, steelMat);
    plank.position.y = ly;
    g.add(plank);
    if (li < 3) {
      // Caixas e potes variados nas prateleiras
      const count = Math.max(2, Math.floor((d > w ? d : w) / 0.55));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count - 0.5;
        const px = w >= d ? t * (w - 0.25) : 0;
        const pz = d > w ? t * (d - 0.25) : 0;
        if ((i + li) % 2 === 0) {
          const bh = 0.28 + ((i * 7 + li * 3) % 3) * 0.08;
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.32, bh, 0.34), boxMat);
          b.position.set(px, ly + 0.025 + bh / 2, pz);
          g.add(b);
        } else {
          const col = jarColors[(i + li) % jarColors.length];
          const jar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.11, 0.26, 10),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.22, transparent: true, opacity: 0.88 })
          );
          jar.position.set(px, ly + 0.155, pz);
          g.add(jar);
        }
      }
    }
  });
  root.add(g);
  colliders.push({ minX: x - w / 2 - 0.04, maxX: x + w / 2 + 0.04, minZ: z - d / 2 - 0.04, maxZ: z + d / 2 + 0.04 });
}

/** Constrói uma mesa vintage da doceria com cadeiras/banquetas. */
function addCandyTable(
  root: THREE.Group,
  colliders: WallCollider[],
  x: number,
  z: number,
  topMat: THREE.Material,
  metalMat: THREE.Material,
  cushionMat: THREE.Material,
  tipped = false
): void {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.72, 10), metalMat);
  leg.position.y = 0.36;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.04, 12), metalMat);
  base.position.y = 0.02;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.055, 16), topMat);
  top.position.y = 0.74;
  grp.add(leg, base, top);

  for (const [cx, cz, tilt] of [[-0.78, 0, 0], [0.78, 0, tipped ? 1.1 : 0]]) {
    const chair = new THREE.Group();
    chair.position.set(cx, 0, cz);
    if (tilt) {
      chair.rotation.z = -tilt;
      chair.position.y = 0.22;
    }
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.44, 8), metalMat);
    cLeg.position.y = 0.22;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), cushionMat);
    seat.position.y = 0.46;
    chair.add(cLeg, seat);
    grp.add(chair);
  }
  root.add(grp);
  colliders.push({ minX: x - 0.58, maxX: x + 0.58, minZ: z - 0.58, maxZ: z + 0.58 });
}

export function buildProvisionalWorld(
  scene: THREE.Scene,
  tex: GameTextureSet,
  isSoftwareGl: boolean
): BuiltWorld {
  const root = new THREE.Group();
  scene.add(root);
  const colliders: WallCollider[] = [];
  const wallMeshes: THREE.Object3D[] = [];
  const doors = new Map<string, DoorRuntime>();
  const interactMeshes: THREE.Object3D[] = [];
  const ambientLights: THREE.PointLight[] = [];

  // Materiais reutilizáveis (ótima performance Intel UHD!)
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x3b251c, roughness: 0.72 });
  const trimWood = new THREE.MeshStandardMaterial({ color: 0x26191a, roughness: 0.68 });
  const trimSteel = new THREE.MeshStandardMaterial({ color: 0x2d343e, roughness: 0.42, metalness: 0.68 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x8e9ba8, roughness: 0.26, metalness: 0.85 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.45, metalness: 0.75 });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.42, metalness: 0.78 });
  const cardboardMat = new THREE.MeshStandardMaterial({ map: tex.cardboard, roughness: 0.9 });
  const porc = new THREE.MeshPhysicalMaterial({ color: 0xe9eef2, roughness: 0.2, clearcoat: 0.55 });
  const candyPink = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.42 });
  const candyColors = [0xf43f5e, 0xfbbf24, 0x38bdf8, 0xa855f7, 0x34d399];

  const getFloorMat = (r: RoomDef) => {
    const map =
      r.floorStyle === 'checker'
        ? tex.checkerFloor
        : r.floorStyle === 'wood'
          ? tex.woodFloor
          : r.floorStyle === 'tile'
            ? tex.tileFloor
            : r.floorStyle === 'concrete'
              ? tex.concreteFloor
              : r.floorStyle === 'void'
                ? tex.voidFloor
                : undefined;
    return new THREE.MeshStandardMaterial({
      color: map ? 0xffffff : r.floorColor,
      map,
      roughness: r.floorStyle === 'tile' ? 0.36 : r.floorStyle === 'checker' ? 0.55 : 0.82,
      metalness: r.floorStyle === 'tile' ? 0.08 : 0.02,
    });
  };

  const getWallMat = (r: RoomDef) => {
    const map =
      r.wallStyle === 'pastel_stripe'
        ? tex.pastelWall
        : r.wallStyle === 'office_wood'
          ? tex.officeWoodWall
          : r.wallStyle === 'tile'
            ? tex.tileWall
            : r.wallStyle === 'forest'
              ? tex.forestWall
              : r.wallStyle === 'concrete'
                ? tex.concreteWall
                : r.wallStyle === 'velvet'
                  ? tex.velvetWall
                  : undefined;
    return new THREE.MeshStandardMaterial({
      color: map ? 0xffffff : r.wallColor,
      map,
      roughness: r.wallStyle === 'tile' ? 0.45 : 0.88,
      metalness: 0.02,
    });
  };

  let bathFlickerLight: THREE.PointLight | null = null;

  // === PISOS, TETOS, VIGAS E LUMINÁRIAS DE TODAS AS SALAS ===
  for (const r of ROOMS) {
    const w = r.maxX - r.minX;
    const d = r.maxZ - r.minZ;
    const cx = (r.minX + r.maxX) / 2;
    const cz = (r.minZ + r.maxZ) / 2;

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), getFloorMat(r));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(cx, 0, cz);
    floor.receiveShadow = true;
    root.add(floor);

    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({
        color: r.id === 'grimace_void' ? r.ceilingColor : 0xffffff,
        map: r.id === 'grimace_void' ? undefined : tex.ceilingTile,
        roughness: 0.94,
      })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(cx, r.height, cz);
    root.add(ceil);

    // Vigas estruturais no teto para profundidade visual
    if (r.id !== 'grimace_void') {
      const beamCount = Math.max(2, Math.floor(w / 4.2));
      for (let i = 1; i < beamCount; i++) {
        const bx = r.minX + (w * i) / beamCount;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, d), trimWood);
        beam.position.set(bx, r.height - 0.08, cz);
        root.add(beam);
      }
    }

    // Luminária estilizada por ambiente
    if (r.id === 'bathroom' || r.id === 'kitchen') {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.24), darkSteel);
      housing.position.set(cx, r.height - 0.05, cz);
      const tube = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.06, 0.12),
        new THREE.MeshStandardMaterial({ color: r.lightColor, emissive: r.lightColor, emissiveIntensity: 1.55 })
      );
      tube.position.set(cx, r.height - 0.1, cz);
      root.add(housing, tube);
    } else if (r.id !== 'grimace_void') {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 6), darkSteel);
      cord.position.set(cx, r.height - 0.17, cz);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.2, 12, 1, true), darkSteel);
      shade.material.side = THREE.DoubleSide;
      shade.position.set(cx, r.height - 0.36, cz);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 10, 8),
        new THREE.MeshStandardMaterial({ color: r.lightColor, emissive: r.lightColor, emissiveIntensity: 1.7 })
      );
      bulb.position.set(cx, r.height - 0.42, cz);
      root.add(cord, shade, bulb);
    }

    const pt = new THREE.PointLight(
      r.lightColor,
      r.lightIntensity * (r.id === 'corridor' ? 9.5 : 13.5),
      Math.max(w, d) * 1.55,
      1.5
    );
    pt.position.set(cx, r.height - 0.55, cz);
    if (!isSoftwareGl && r.id === 'office') {
      pt.castShadow = true;
      pt.shadow.mapSize.set(512, 512);
      pt.shadow.bias = -0.001;
    }
    root.add(pt);
    ambientLights.push(pt);
    if (r.id === 'bathroom') bathFlickerLight = pt;
  }

  // Materiais de parede
  const roomWallMat = (id: RoomId) => getWallMat(ROOMS.find((x) => x.id === id)!);
  const officeWall = roomWallMat('office');
  const hallWall = roomWallMat('hall');
  const kitchenWall = roomWallMat('kitchen');
  const bathWall = roomWallMat('bathroom');
  const corrWall = roomWallMat('corridor');
  const meowlWall = roomWallMat('meowl_room');
  const storageWall = roomWallMat('storage');
  const mateoWall = roomWallMat('mateo_room');
  const voidWall = roomWallMat('grimace_void');

  const darkFrame = new THREE.MeshStandardMaterial({ color: 0x1b1518, roughness: 0.48, metalness: 0.25 });
  const nightGlass = new THREE.MeshBasicMaterial({ map: tex.windowNight });

  // Função auxiliar para janela lateral do escritório com profundidade, persiana e luar
  const addWindowWall = (xPos: number, zMin: number, zMax: number, winZ: number, facingRight: boolean) => {
    const winW = 2.35;
    const winBot = 1.02;
    const winTop = 2.52;
    addSegmentWall(root, colliders, wallMeshes, xPos, zMin, xPos, winZ - winW / 2, 3.3, officeWall, trimWood);
    addSegmentWall(root, colliders, wallMeshes, xPos, winZ + winW / 2, xPos, zMax, 3.3, officeWall, trimWood);
    addSegmentWall(root, colliders, wallMeshes, xPos, winZ - winW / 2, xPos, winZ + winW / 2, winBot, officeWall, trimWood, true, 0);
    addSegmentWall(root, colliders, wallMeshes, xPos, winZ - winW / 2, xPos, winZ + winW / 2, 3.3, officeWall, null, false, winTop);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, winW + 0.22), darkFrame);
    sill.position.set(xPos, winBot, winZ);
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, winW + 0.22), darkFrame);
    header.position.set(xPos, winTop, winZ);
    root.add(sill, header);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, winTop - winBot), nightGlass);
    glass.position.set(xPos + (facingRight ? -0.13 : 0.13), (winBot + winTop) / 2, winZ);
    glass.rotation.y = facingRight ? Math.PI / 2 : -Math.PI / 2;
    root.add(glass);

    // Moldura cruzada + persianas entreabertas no topo
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, winTop - winBot, 0.06), darkFrame);
    crossV.position.set(xPos, (winBot + winTop) / 2, winZ);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, winW), darkFrame);
    crossH.position.set(xPos, (winBot + winTop) / 2, winZ);
    root.add(crossV, crossH);
    for (let s = 0; s < 4; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, winW - 0.1), trimWood);
      slat.position.set(xPos + (facingRight ? 0.08 : -0.08), winTop - 0.12 - s * 0.1, winZ);
      slat.rotation.z = facingRight ? 0.28 : -0.28;
      root.add(slat);
    }

    // Luz azulada suave do luar
    const moon = new THREE.PointLight(0x6b90ff, 5.2, 6.2, 1.7);
    moon.position.set(xPos + (facingRight ? 0.9 : -0.9), 1.9, winZ);
    root.add(moon);
  };

  // === PAREDES EXTERNAS E DIVISÓRIAS (100% ALINHADAS COM mapData.ts) ===
  // Escritório (-4..4, -3.5..3.5)
  addSegmentWall(root, colliders, wallMeshes, -4, -3.5, 4, -3.5, 3.3, officeWall, trimWood);
  addWindowWall(-4, -3.5, 3.5, -0.35, true);
  addWindowWall(4, -3.5, 3.5, -0.35, false);
  addSegmentWall(root, colliders, wallMeshes, -4, 3.5, -1.0, 3.5, 3.3, officeWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 1.0, 3.5, 4, 3.5, 3.3, officeWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -1.0, 3.5, 1.0, 3.5, 3.3, officeWall, null, false, 2.45);

  // Salão (-6.5..6.5, 3.5..11.5)
  addSegmentWall(root, colliders, wallMeshes, -6.5, 3.5, -4, 3.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 4, 3.5, 6.5, 3.5, 3.6, hallWall, trimWood);
  // Salão <-> Cozinha (abertura z:6.5..8.5)
  addSegmentWall(root, colliders, wallMeshes, -6.5, 3.5, -6.5, 6.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -6.5, 8.5, -6.5, 11.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -6.5, 6.5, -6.5, 8.5, 3.6, hallWall, null, false, 2.45);
  // Salão <-> Banheiro (abertura z:6.5..8.5)
  addSegmentWall(root, colliders, wallMeshes, 6.5, 3.5, 6.5, 6.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 6.5, 8.5, 6.5, 11.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 6.5, 6.5, 6.5, 8.5, 3.6, hallWall, null, false, 2.45);
  // Salão <-> Corredor (z=11.5, aberturas x:-4.2..-2.2 e x:2.2..4.2)
  addSegmentWall(root, colliders, wallMeshes, -6.5, 11.5, -4.2, 11.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -2.2, 11.5, 2.2, 11.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 4.2, 11.5, 6.5, 11.5, 3.6, hallWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -4.2, 11.5, -2.2, 11.5, 3.6, hallWall, null, false, 2.45);
  addSegmentWall(root, colliders, wallMeshes, 2.2, 11.5, 4.2, 11.5, 3.6, hallWall, null, false, 2.45);

  // Cozinha (-13..-6.5, 3.5..11.5) + saída p/ corredor (x:-10.55..-8.65 em z=11.5)
  addSegmentWall(root, colliders, wallMeshes, -13, 3.5, -6.5, 3.5, 3.3, kitchenWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, -13, 3.5, -13, 11.5, 3.3, kitchenWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, -13, 11.5, -10.55, 11.5, 3.3, kitchenWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, -8.65, 11.5, -6.5, 11.5, 3.3, kitchenWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, -10.55, 11.5, -8.65, 11.5, 3.3, kitchenWall, null, false, 2.4);

  // Banheiro (6.5..12.2, 3.5..11.5)
  addSegmentWall(root, colliders, wallMeshes, 6.5, 3.5, 12.2, 3.5, 3.1, bathWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, 12.2, 3.5, 12.2, 11.5, 3.1, bathWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, 6.5, 11.5, 12.2, 11.5, 3.1, bathWall, trimSteel);

  // Corredor de Serviço (-13..12.2, 11.5..14.3)
  addSegmentWall(root, colliders, wallMeshes, -13, 11.5, -13, 14.3, 3.1, corrWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 12.2, 11.5, 12.2, 14.3, 3.1, corrWall, trimWood);
  // Parede sul do corredor (z=14.3) com 3 portas: Meowl (-7.2..-5.2), Depósito (0.25..2.25), Mateo (7.6..9.6)
  addSegmentWall(root, colliders, wallMeshes, -13, 14.3, -7.2, 14.3, 3.1, corrWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -5.2, 14.3, 0.25, 14.3, 3.1, corrWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 2.25, 14.3, 7.6, 14.3, 3.1, corrWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, 9.6, 14.3, 12.2, 14.3, 3.1, corrWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -7.2, 14.3, -5.2, 14.3, 3.1, corrWall, null, false, 2.45);
  addSegmentWall(root, colliders, wallMeshes, 0.25, 14.3, 2.25, 14.3, 3.1, corrWall, null, false, 2.45);
  addSegmentWall(root, colliders, wallMeshes, 7.6, 14.3, 9.6, 14.3, 3.1, corrWall, null, false, 2.45);

  // Quarto do Meowl (-10..-2.5, 14.3..20.5)
  addSegmentWall(root, colliders, wallMeshes, -10, 14.3, -10, 20.5, 3.2, meowlWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -2.5, 14.3, -2.5, 20.5, 3.2, meowlWall, trimWood);
  addSegmentWall(root, colliders, wallMeshes, -10, 20.5, -2.5, 20.5, 3.2, meowlWall, trimWood);

  // Depósito (-2.5..5.0, 14.3..20.5)
  addSegmentWall(root, colliders, wallMeshes, 5.0, 14.3, 5.0, 20.5, 3.3, storageWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, -2.5, 20.5, 5.0, 20.5, 3.3, storageWall, trimSteel);

  // Quarto do Mateo (5.0..12.2, 14.3..20.5)
  addSegmentWall(root, colliders, wallMeshes, 12.2, 14.3, 12.2, 20.5, 3.1, mateoWall, trimSteel);
  addSegmentWall(root, colliders, wallMeshes, 5.0, 20.5, 12.2, 20.5, 3.1, mateoWall, trimSteel);

  // === CANOS DE TETO NO CORREDOR ===
  for (const pz of [12.0, 13.7]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 24.8, 8), pipeMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(-0.4, 2.86, pz);
    root.add(pipe);
  }

  // === LETREIROS NEON NAS PORTAS ===
  const addSign = (texture: THREE.CanvasTexture, x: number, y: number, z: number, ry: number, w = 1.65, h = 0.5) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.06), darkFrame);
    frame.position.set(x, y, z);
    frame.rotation.y = ry;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: texture })
    );
    face.position.set(0, 0, 0.036);
    frame.add(face);
    root.add(frame);
  };

  addSign(tex.signShopNeon, 0, 2.9, 11.34, Math.PI, 3.6, 0.95);
  addSign(tex.signKitchen, -6.34, 2.82, 7.5, Math.PI / 2, 1.55, 0.45);
  addSign(tex.signBathroom, 6.34, 2.82, 7.5, -Math.PI / 2, 1.55, 0.45);
  addSign(tex.signMeowl, -6.2, 2.75, 14.16, Math.PI, 1.5, 0.44);
  addSign(tex.signStorage, 1.25, 2.75, 14.16, Math.PI, 1.65, 0.44);
  addSign(tex.signMateo, 8.6, 2.75, 14.16, Math.PI, 1.7, 0.44);

  // === PORTAS ARTICULADAS COM MOLDURA E TRINCO ===
  const doorWoodMat = new THREE.MeshStandardMaterial({ map: tex.doorWood, roughness: 0.65 });
  for (const d of DOORS) {
    const pivot = new THREE.Group();
    pivot.position.set(d.position.x, 0, d.position.z);
    pivot.rotation.y = d.rotationY;

    // Batente / moldura ao redor da porta
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.12, d.height + 0.08, 0.3), trimWood);
    jambL.position.set(-d.width / 2, d.height / 2, 0);
    const jambR = jambL.clone();
    jambR.position.x = d.width / 2;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(d.width + 0.24, 0.14, 0.32), trimWood);
    lintel.position.set(0, d.height + 0.04, 0);
    pivot.add(jambL, jambR, lintel);

    const panelMat = doorWoodMat.clone();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(d.width - 0.12, d.height - 0.04, 0.12), panelMat);
    panel.position.set(d.width / 2 - 0.06, d.height / 2, 0);
    panel.castShadow = true;
    panel.userData = { interactId: d.id, interactKind: 'door' };

    const handle = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.92 })
    );
    handle.position.set(d.width - 0.28, 1.05, 0.11);
    const handleBack = handle.clone();
    handleBack.position.z = -0.11;
    panel.add(handle, handleBack);

    const indicatorMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.05,
    });
    const ind = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.34), indicatorMat);
    ind.position.set(0, d.height + 0.15, 0);
    pivot.add(ind);

    const hinge = new THREE.Group();
    hinge.position.set(-d.width / 2 + 0.06, 0, 0);
    hinge.add(panel);
    pivot.add(hinge);
    root.add(pivot);
    interactMeshes.push(panel);

    const isHoriz = Math.abs(Math.cos(d.rotationY)) > 0.5;
    const collider: WallCollider = isHoriz
      ? { minX: d.position.x - d.width / 2, maxX: d.position.x + d.width / 2, minZ: d.position.z - 0.14, maxZ: d.position.z + 0.14 }
      : { minX: d.position.x - 0.14, maxX: d.position.x + 0.14, minZ: d.position.z - d.width / 2, maxZ: d.position.z + d.width / 2 };

    hinge.rotation.y = Math.PI * 0.48;
    doors.set(d.id, {
      def: d,
      pivot: hinge,
      panelMat,
      indicatorMat,
      open: true,
      sabotaged: false,
      angle: Math.PI * 0.48,
      collider,
    });
  }

  // === ESCRITÓRIO (Estação FNAF 4 + Abajur + Mesa de Monitoramento + Pôsteres) ===
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, 0, -2.0);
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.38, 2.02), darkWood);
  bedFrame.position.y = 0.28;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.48, 1.42, 0.16), darkWood);
  headboard.position.set(0, 0.71, -0.97);
  const footboard = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.65, 0.15), darkWood);
  footboard.position.set(0, 0.33, 0.96);
  // 4 colunas torneadas da cama
  for (const [px, pz, ph] of [[-1.18, -0.97, 1.62], [1.18, -0.97, 1.62], [-1.18, 0.96, 0.85], [1.18, 0.96, 0.85]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, ph, 8), darkWood);
    post.position.set(px, ph / 2, pz);
    bedGroup.add(post);
  }
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.3, 1.84),
    new THREE.MeshStandardMaterial({ map: tex.bedQuilt, roughness: 0.9 })
  );
  mattress.position.y = 0.6;
  mattress.receiveShadow = true;
  mattress.userData = { interactId: 'bed_station', interactKind: 'bed_station' };
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xeee8e2, roughness: 0.94 });
  const pillowL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.17, 0.48), pillowMat);
  pillowL.position.set(-0.52, 0.81, -0.6);
  const pillowR = pillowL.clone();
  pillowR.position.x = 0.52;
  bedGroup.add(frameBox(2.22, 0.08, 0.55, 0, 0.74, 0.62, new THREE.MeshStandardMaterial({ color: 0x5c192d, roughness: 0.92 })));
  bedGroup.add(bedFrame, headboard, footboard, mattress, pillowL, pillowR);
  root.add(bedGroup);
  interactMeshes.push(mattress);

  // Tapete sob a cama
  const offRug = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.8), new THREE.MeshStandardMaterial({ color: 0x4b2131, roughness: 0.95 }));
  offRug.rotation.x = -Math.PI / 2;
  offRug.position.set(0, 0.01, -1.6);
  root.add(offRug);

  // Criado-mudo + abajur quente + relógio digital
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 0.58), darkWood);
  nightstand.position.set(1.72, 0.32, -2.55);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.28, 12), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.32, metalness: 0.75 }));
  lampBase.position.set(1.72, 0.78, -2.55);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.25, 0.28, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xfbbf24, emissiveIntensity: 0.95, roughness: 0.68 })
  );
  lampShade.position.set(1.72, 1.04, -2.55);
  const bedLampLight = new THREE.PointLight(0xffcb77, 6.2, 6.8, 1.75);
  bedLampLight.position.set(1.72, 1.08, -2.25);
  const clock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.12), darkSteel);
  clock.position.set(1.52, 0.695, -2.35);
  const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.065), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  clockFace.position.set(1.52, 0.695, -2.285);
  root.add(nightstand, lampBase, lampShade, bedLampLight, clock, clockFace);

  // Estação / Mesa de segurança lateral com 2 monitores CRT + cadeira + copo
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.82, 0.78), darkWood);
  desk.position.set(-2.65, 0.41, -2.65);
  for (const [mx, ry] of [[-2.95, 0.14], [-2.35, -0.18]]) {
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.38, 0.26), darkSteel);
    mon.position.set(mx, 1.01, -2.72);
    mon.rotation.y = ry;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshBasicMaterial({ map: tex.screenSecurity }));
    scr.position.set(0, 0, 0.135);
    mon.add(scr);
    root.add(mon);
  }
  root.add(desk);

  // Pôsteres emoldurados no escritório
  addPoster(root, tex.posterCandy, -2.3, 1.98, -3.37, 0);
  addPoster(root, tex.posterRules, 2.3, 1.98, -3.37, 0);

  // === SALÃO PRINCIPAL (LOJA DE DOCES ASSOMBRADA!) ===
  // Balcão de doces com vitrine de vidro e rodapé listrado
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.96, 1.18), candyPink);
  counterBase.position.set(0, 0.48, 7.6);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.36), porc);
  counterTop.position.set(0, 1.0, 7.6);
  const vitrine = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.44, 0.62),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.08, transparent: true, opacity: 0.32, clearcoat: 1.0 })
  );
  vitrine.position.set(0, 1.26, 7.55);
  root.add(counterBase, counterTop, vitrine);
  colliders.push({ minX: -2.3, maxX: 2.3, minZ: 6.9, maxZ: 8.3 });

  // Doces e bolos coloridos dentro da vitrine
  for (let i = -3; i <= 3; i++) {
    const col = candyColors[(i + 3) % candyColors.length];
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.42), porc);
    tray.position.set(i * 0.56, 1.07, 7.55);
    const candy = new THREE.Mesh(
      i % 2 === 0 ? new THREE.SphereGeometry(0.11, 10, 8) : new THREE.CylinderGeometry(0.12, 0.14, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 })
    );
    candy.position.set(i * 0.56, 1.17, 7.55);
    root.add(tray, candy);
  }

  // Máquinas de chiclete vintage (Gumball Machines)
  for (const gx of [-4.9, 4.9]) {
    const gmBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.92, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 }));
    gmBase.position.set(gx, 0.46, 4.35);
    const gmGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.1, transparent: true, opacity: 0.55 }));
    gmGlobe.position.set(gx, 1.14, 4.35);
    const gmCore = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), new THREE.MeshStandardMaterial({ color: gx < 0 ? 0x38bdf8 : 0xf43f5e, roughness: 0.3 }));
    gmCore.position.set(gx, 1.11, 4.35);
    root.add(gmBase, gmGlobe, gmCore);
    colliders.push({ minX: gx - 0.32, maxX: gx + 0.32, minZ: 4.02, maxZ: 4.68 });
  }

  // Prateleiras abertas de doces encostadas na parede norte do Salão
  addOpenRack(root, colliders, -5.6, 9.8, 0.85, 2.2, 2.35, darkWood, cardboardMat, candyColors);
  addOpenRack(root, colliders, 5.6, 9.8, 0.85, 2.2, 2.35, darkWood, cardboardMat, candyColors);

  // Mesinhas da doceria (uma banqueta caída para clima de terror!)
  addCandyTable(root, colliders, -3.7, 5.9, porc, darkSteel, candyPink, false);
  addCandyTable(root, colliders, 3.7, 5.9, porc, darkSteel, candyPink, true);

  // Pôsteres no Salão
  addPoster(root, tex.posterCandy, -5.2, 2.0, 3.63, 0);
  addPoster(root, tex.posterShake, 5.2, 2.0, 3.63, 0);
  addPoster(root, tex.posterNuggets, 0, 2.05, 11.35, Math.PI);

  // === COZINHA (Bancadas inox, coifa, geladeira + 3 máquinas interativas!) ===
  // Coifa metálica industrial sobre as máquinas
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 7.2), steel);
  hood.position.set(-12.2, 2.55, 7.5);
  root.add(hood);

  // Geladeira comercial dupla
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.25, 1.55), steel);
  fridge.position.set(-9.5, 1.125, 4.1);
  const fLine = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.1, 0.04), darkSteel);
  fLine.position.set(-9.5, 1.12, 4.88);
  root.add(fridge, fLine);
  colliders.push({ minX: -10.0, maxX: -9.0, minZ: 3.6, maxZ: 4.65 });

  // Bancada auxiliar sul da cozinha
  const kCounter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.92, 0.8), steel);
  kCounter.position.set(-7.9, 0.46, 10.95);
  root.add(kCounter);
  colliders.push({ minX: -9.1, maxX: -6.7, minZ: 10.5, maxZ: 11.4 });

  // Máquina de Nuggets (vitrada com lâmpada quente!)
  const nugMac = new THREE.Group();
  nugMac.position.set(-12.15, 0, 5.2);
  const nugBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.0, 1.25), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.42, metalness: 0.28 }));
  nugBody.position.y = 1.0;
  nugBody.userData = { interactId: 'nugget_machine', interactKind: 'nugget_machine' };
  const nugWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.86, 0.96),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.78 })
  );
  nugWin.position.set(0.47, 1.28, 0);
  const nugTray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.92), steel);
  nugTray.position.set(0.55, 0.82, 0);
  nugMac.add(nugBody, nugWin, nugTray);
  root.add(nugMac);
  interactMeshes.push(nugBody);

  // Bebedouro
  const waterMac = new THREE.Group();
  waterMac.position.set(-12.15, 0, 7.6);
  const waterBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.28, 0.74), steel);
  waterBody.position.y = 0.64;
  waterBody.userData = { interactId: 'water_dispenser', interactKind: 'water_dispenser' };
  const jug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.25, 0.58, 14),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.82, clearcoat: 1.0 })
  );
  jug.position.y = 1.56;
  waterMac.add(waterBody, jug);
  root.add(waterMac);
  interactMeshes.push(waterBody);

  // Máquina de Milkshakes (3 bicos + cabeçalho iluminado)
  const shakeMac = new THREE.Group();
  shakeMac.position.set(-12.15, 0, 9.9);
  const shakeBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.98, 1.24), new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.34, metalness: 0.28 }));
  shakeBody.position.y = 0.99;
  shakeBody.userData = { interactId: 'milkshake_machine', interactKind: 'milkshake_machine' };
  const shakeHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.3, 1.02),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xc026d3, emissiveIntensity: 0.85 })
  );
  shakeHeader.position.set(0.47, 1.72, 0);
  const shakeNozzle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.86), steel);
  shakeNozzle.position.set(0.47, 1.16, 0);
  shakeMac.add(shakeBody, shakeHeader, shakeNozzle);
  root.add(shakeMac);
  interactMeshes.push(shakeBody);

  addPoster(root, tex.posterNuggets, -12.84, 1.95, 3.9, Math.PI / 2);
  addPoster(root, tex.posterShake, -12.84, 1.95, 11.1, Math.PI / 2);

  // === BANHEIRO (Divisória de cabine, pia com espelho, cone molhado, vaso interativo!) ===
  const stallWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 0.1), darkSteel);
  stallWall.position.set(11.05, 1.05, 5.7);
  const stallWall2 = stallWall.clone();
  stallWall2.position.set(11.05, 1.05, 8.75);
  root.add(stallWall, stallWall2);
  colliders.push({ minX: 9.98, maxX: 12.15, minZ: 5.62, maxZ: 5.78 });
  colliders.push({ minX: 9.98, maxX: 12.15, minZ: 8.67, maxZ: 8.83 });

  const toiletGrp = new THREE.Group();
  toiletGrp.position.set(11.2, 0, 7.2);
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.33, 0.48, 14), porc);
  tBase.position.y = 0.24;
  tBase.userData = { interactId: 'toilet', interactKind: 'toilet' };
  const tBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.27, 0.22, 16), porc);
  tBowl.position.set(-0.08, 0.56, 0);
  tBowl.userData = { interactId: 'toilet', interactKind: 'toilet' };
  const tTank = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.74, 0.64), porc);
  tTank.position.set(0.28, 0.85, 0);
  tTank.userData = { interactId: 'toilet', interactKind: 'toilet' };
  toiletGrp.add(tBase, tBowl, tTank);
  root.add(toiletGrp);
  interactMeshes.push(tBase, tBowl, tTank);

  // Pia + torneira + espelho + cone "piso molhado"
  const vanity = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.84, 1.25), porc);
  vanity.position.set(9.2, 0.42, 4.02);
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.02), new THREE.MeshStandardMaterial({ color: 0x9fb2c4, roughness: 0.06, metalness: 0.96 }));
  mirror.position.set(9.2, 1.56, 3.63);
  const wetCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.58, 4), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 }));
  wetCone.position.set(8.3, 0.29, 9.8);
  root.add(vanity, mirror, wetCone);

  // === QUARTO DO MEOWL (Floresta bege, galho/poleiro, tapete, luzinhas quentes e tigela dinâmica!) ===
  const meowlRug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 24), new THREE.MeshStandardMaterial({ map: tex.rugWoven, roughness: 0.96 }));
  meowlRug.rotation.x = -Math.PI / 2;
  meowlRug.position.set(-6.25, 0.015, 17.8);
  root.add(meowlRug);

  // Poleiro / tronco natural do Meowl
  const perchBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.86, 0.36, 16), darkWood);
  perchBase.position.set(-6.25, 0.18, 18.7);
  root.add(perchBase);

  // Galhos decorativos nos cantos do quarto
  for (const [tx, tz] of [[-9.1, 19.6], [-3.3, 19.6]]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.9, 10), darkWood);
    trunk.position.set(tx, 1.45, tz);
    root.add(trunk);
  }

  // Luzes quentes penduradas no teto do quarto do Meowl
  for (let i = 0; i < 5; i++) {
    const lx = -8.6 + i * 1.18;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd580, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
    );
    bulb.position.set(lx, 2.86 - Math.sin((i / 4) * Math.PI) * 0.22, 17.8);
    root.add(bulb);
  }

  // Tigela cerâmica do Meowl + pilha de nuggets visível dentro!
  const bowlMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.32 });
  const meowlBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.16, 16), bowlMat);
  meowlBowl.position.set(-6.25, 0.08, 17.4);
  meowlBowl.userData = { interactId: 'meowl_bowl', interactKind: 'meowl_bowl' };
  root.add(meowlBowl);
  interactMeshes.push(meowlBowl);

  const meowlNuggetsMesh = new THREE.Group();
  meowlNuggetsMesh.position.set(-6.25, 0.17, 17.4);
  const nMat = new THREE.MeshStandardMaterial({ map: tex.nuggetCrust, roughness: 0.9 });
  for (const [nx, nz] of [[-0.08, 0.04], [0.09, 0.02], [0, -0.08], [0, 0.07]]) {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), nMat);
    n.scale.set(1.1, 0.65, 0.85);
    n.position.set(nx, 0, nz);
    meowlNuggetsMesh.add(n);
  }
  root.add(meowlNuggetsMesh);

  // === DEPÓSITO (Estantes industriais abertas + 7 recipientes vasculháveis interativos!) ===
  addOpenRack(root, colliders, -1.35, 17.4, 0.9, 3.2, 2.35, darkSteel, cardboardMat, candyColors);
  addOpenRack(root, colliders, 3.85, 17.4, 0.9, 3.2, 2.35, darkSteel, cardboardMat, candyColors);

  const storageContainers = new Map<
    string,
    { group: THREE.Group; lid?: THREE.Object3D; highlightMat: THREE.MeshStandardMaterial; label: string }
  >();
  for (const sc of STORAGE_CONTAINERS) {
    const sg = new THREE.Group();
    sg.position.set(sc.position.x, sc.position.y, sc.position.z);
    sg.rotation.y = sc.rotationY ?? 0;

    const highlightMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      emissive: 0x92400e,
      emissiveIntensity: 0.42,
      roughness: 0.35,
      metalness: 0.65,
    });
    let lid: THREE.Object3D | undefined;

    if (sc.kind === 'locker' || sc.kind === 'cabinet') {
      const w = 0.72;
      const h = sc.kind === 'locker' ? 1.95 : 1.72;
      const d = 0.56;
      const bodyMat = sc.kind === 'locker' ? new THREE.MeshStandardMaterial({ color: 0x3b4958, roughness: 0.55, metalness: 0.55 }) : darkWood;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
      body.position.y = h / 2;
      body.userData = { interactId: sc.id, interactKind: 'storage_container' };
      const door = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, h - 0.14, 0.05), bodyMat);
      door.position.set(0, h / 2, d / 2 + 0.025);
      door.userData = { interactId: sc.id, interactKind: 'storage_container' };
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), highlightMat);
      handle.position.set(w / 2 - 0.14, h * 0.52, d / 2 + 0.06);
      handle.userData = { interactId: sc.id, interactKind: 'storage_container' };
      lid = door;
      sg.add(body, door, handle);
      interactMeshes.push(body, door, handle);
      colliders.push({
        minX: sc.position.x - 0.34,
        maxX: sc.position.x + 0.34,
        minZ: sc.position.z - 0.34,
        maxZ: sc.position.z + 0.34,
      });
    } else if (sc.kind === 'drawer') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.9, 0.56), new THREE.MeshStandardMaterial({ color: 0x454953, roughness: 0.62, metalness: 0.38 }));
      body.position.y = 0.45;
      body.userData = { interactId: sc.id, interactKind: 'storage_container' };
      const topDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.06), darkSteel);
      topDrawer.position.set(0, 0.68, 0.29);
      topDrawer.userData = { interactId: sc.id, interactKind: 'storage_container' };
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.05), highlightMat);
      pull.position.set(0, 0.68, 0.33);
      pull.userData = { interactId: sc.id, interactKind: 'storage_container' };
      lid = topDrawer;
      sg.add(body, topDrawer, pull);
      interactMeshes.push(body, topDrawer, pull);
    } else {
      const w = sc.kind === 'crate' ? 1.05 : 0.62;
      const h = sc.kind === 'crate' ? 0.72 : 0.48;
      const d = sc.kind === 'crate' ? 0.9 : 0.56;
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), sc.kind === 'crate' ? darkWood : cardboardMat);
      box.position.y = h / 2;
      box.userData = { interactId: sc.id, interactKind: 'storage_container' };
      const boxLid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, d + 0.04), cardboardMat);
      boxLid.position.y = h + 0.035;
      boxLid.userData = { interactId: sc.id, interactKind: 'storage_container' };
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.05), highlightMat);
      latch.position.set(0, h - 0.02, d / 2 + 0.03);
      latch.userData = { interactId: sc.id, interactKind: 'storage_container' };
      lid = boxLid;
      sg.add(box, boxLid, latch);
      interactMeshes.push(box, boxLid, latch);
      if (sc.kind === 'crate') {
        colliders.push({
          minX: sc.position.x - 0.56,
          maxX: sc.position.x + 0.56,
          minZ: sc.position.z - 0.48,
          maxZ: sc.position.z + 0.48,
        });
      }
    }

    root.add(sg);
    storageContainers.set(sc.id, { group: sg, lid, highlightMat, label: sc.label });
  }

  // Poeira suspensa sutil pela loja inteira (atmosfera abandonada, leve em GPU integrada)
  const ambDustCount = 160;
  const ambDustPos = new Float32Array(ambDustCount * 3);
  for (let i = 0; i < ambDustCount; i++) {
    ambDustPos[i * 3] = -12 + ((i * 53) % 240) / 10;
    ambDustPos[i * 3 + 1] = 0.4 + ((i * 37) % 26) / 10;
    ambDustPos[i * 3 + 2] = -3 + ((i * 71) % 230) / 10;
  }
  const ambDustGeo = new THREE.BufferGeometry();
  ambDustGeo.setAttribute('position', new THREE.BufferAttribute(ambDustPos, 3));
  const ambientDustPoints = new THREE.Points(
    ambDustGeo,
    new THREE.PointsMaterial({
      map: tex.dustParticle,
      size: 0.075,
      color: 0xe6dfd3,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  root.add(ambientDustPoints);

  // === QUARTO DO MATEO (Sala técnica misteriosa com monitor, quadro e mesa!) ===
  const mDesk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.82, 0.85), darkSteel);
  mDesk.position.set(9.2, 0.41, 19.3);
  const mMon = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.16), darkFrame);
  mMon.position.set(9.2, 1.06, 19.45);
  const mScr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ map: tex.screenSecurity }));
  mScr.position.set(0, 0, -0.09);
  mScr.rotation.y = Math.PI;
  mMon.add(mScr);
  const mBoard = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.06), new THREE.MeshStandardMaterial({ color: 0x6c4f35, roughness: 0.92 }));
  mBoard.position.set(12.06, 1.65, 17.2);
  mBoard.rotation.y = -Math.PI / 2;
  const nasaFlag = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: tex.nasaLogo, transparent: true }));
  nasaFlag.position.set(9.2, 1.85, 20.36);
  nasaFlag.rotation.y = Math.PI;
  root.add(mDesk, mMon, mBoard, nasaFlag);
  colliders.push({ minX: 8.1, maxX: 10.3, minZ: 18.8, maxZ: 19.8 });

  // === DIMENSÃO ANÔMALA DO GRIMACE (x:40..52, z:40..52) ===
  addSegmentWall(root, colliders, wallMeshes, 40, 40, 52, 40, 5.5, voidWall, null);
  addSegmentWall(root, colliders, wallMeshes, 40, 52, 52, 52, 5.5, voidWall, null);
  addSegmentWall(root, colliders, wallMeshes, 40, 40, 40, 52, 5.5, voidWall, null);
  addSegmentWall(root, colliders, wallMeshes, 52, 40, 52, 52, 5.5, voidWall, null);
  const voidOrbitGroup = new THREE.Group();
  voidOrbitGroup.position.set(46, 0, 43.2);
  const portalMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.1 + i * 0.85, 1.24 + i * 0.85, 32), portalMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04 + i * 0.02;
    voidOrbitGroup.add(ring);
  }
  const monoMat = new THREE.MeshStandardMaterial({ color: 0x581c87, emissive: 0x7e22ce, emissiveIntensity: 0.72, roughness: 0.25 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const mono = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.8 + (i % 2) * 0.8, 0.75), monoMat);
    mono.position.set(Math.cos(a) * 4.1, 1.6, Math.sin(a) * 4.1);
    mono.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
    voidOrbitGroup.add(mono);
  }
  root.add(voidOrbitGroup);

  // === SACOS DE LIXO (evento Lixeira Freddy) ===
  const trashMeshes = new Map<string, THREE.Group>();
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x1b1c22, roughness: 0.52 });
  for (const sp of TRASH_SPAWN_POINTS) {
    const tg = new THREE.Group();
    tg.position.set(sp.position.x, sp.position.y, sp.position.z);
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bagMat);
    bag.scale.set(1, 0.82, 1);
    bag.position.y = 0.22;
    bag.userData = { interactId: sp.id, interactKind: 'trash_pile' };
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 6), bagMat);
    top.position.y = 0.46;
    tg.add(bag, top);
    tg.visible = false;
    root.add(tg);
    trashMeshes.set(sp.id, tg);
    interactMeshes.push(bag);
  }

  // === PÉ DE CABRA ESCONDIDO ===
  const crowbarMesh = new THREE.Group();
  const cbMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.85, emissive: 0x450a0a, emissiveIntensity: 0.55 });
  const cbBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.88, 8), cbMat);
  cbBar.rotation.z = Math.PI / 2;
  cbBar.position.y = 0.16;
  cbBar.userData = { interactId: 'crowbar_pickup', interactKind: 'crowbar_pickup' };
  const cbHook = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.03, 6, 10, Math.PI), cbMat);
  cbHook.position.set(0.42, 0.16, 0.05);
  crowbarMesh.add(cbBar, cbHook);
  root.add(crowbarMesh);
  interactMeshes.push(cbBar);

  // === CHAVE DOURADA (roubada por Mateo) ===
  const keyMesh = new THREE.Group();
  const keyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.94, emissive: 0xa16207, emissiveIntensity: 0.65 });
  const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 12), keyMat);
  kRing.position.y = 0.24;
  kRing.userData = { interactId: 'key_pickup', interactKind: 'key_pickup' };
  const kStem = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.032), keyMat);
  kStem.position.y = 0.05;
  kStem.userData = { interactId: 'key_pickup', interactKind: 'key_pickup' };
  keyMesh.add(kRing, kStem);
  keyMesh.visible = false;
  root.add(keyMesh);
  interactMeshes.push(kRing, kStem);

  // === PISTA FÍSICA DO MATEO (Crachá / Bilhete luminoso azul) ===
  const clueMesh = new THREE.Group();
  const clueCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.03, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xbfdbfe, emissive: 0x2563eb, emissiveIntensity: 0.55, roughness: 0.4 })
  );
  clueCard.userData = { interactId: 'mateo_clue', interactKind: 'mateo_clue' };
  const clueBadge = new THREE.Mesh(
    new THREE.CircleGeometry(0.08, 12),
    new THREE.MeshStandardMaterial({ map: tex.nasaLogo, transparent: true })
  );
  clueBadge.rotation.x = -Math.PI / 2;
  clueBadge.position.y = 0.02;
  clueMesh.add(clueCard, clueBadge);
  clueMesh.visible = false;
  root.add(clueMesh);
  interactMeshes.push(clueCard);

  return {
    colliders,
    wallMeshes,
    doors,
    interactMeshes,
    trashMeshes,
    crowbarMesh,
    keyMesh,
    clueMesh,
    meowlNuggetsMesh,
    voidOrbitGroup,
    storageContainers,
    ambientDustPoints,
    ambientLights,
    bedLampLight,
    bathFlickerLight,
    dispose: () => {
      scene.remove(root);
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material.dispose();
        }
      });
    },
  };
}

function frameBox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

function addPoster(
  root: THREE.Group,
  texture: THREE.CanvasTexture,
  x: number,
  y: number,
  z: number,
  ry: number
): void {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.18, 0.04), new THREE.MeshStandardMaterial({ color: 0x1a1414, roughness: 0.6 }));
  frame.position.set(x, y, z);
  frame.rotation.y = ry;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.08), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.62 }));
  art.position.z = 0.024;
  frame.add(art);
  root.add(frame);
}
