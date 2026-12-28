import * as THREE from 'three';
import { asset } from './paths';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface Flacon3DSpec {
  slug: string;
  labelTitle: string;
  subLabel: string;
  inspiredBy: string;
  priceEur: number;
  concentration: string;
  bodyHex: string;
  capHex: string;
  goldHex: string;
  mistHex: string;
  isPorcelain?: boolean;
  isCollectorX?: boolean;
  fallbackRender: string;
  notes: { top: string; heart: string; base: string };
}

export const FLACON_3D_SPECS: Flacon3DSpec[] = [
  {
    slug: 'amira-prive',
    labelTitle: 'PRIVE',
    subLabel: 'Extrait de Parfum · 50%',
    inspiredBy: 'Baccarat Rouge 540',
    priceEur: 55.0,
    concentration: '50% Extrait',
    bodyHex: '#09080c',
    capHex: '#0a090e',
    goldHex: '#e8c468',
    mistHex: '#f5d27a',
    fallbackRender: asset('/images/campaign/hero-amira-prive-3d.webp'),
    notes: { top: 'Шафран · Жасмин', heart: 'Амбърууд · Сива амбра', base: 'Елова смола · Кедър' },
  },
  {
    slug: 'caprise',
    labelTitle: 'CAPRISE',
    subLabel: 'EXTRAIT DE PARFUM · 50%',
    inspiredBy: 'Nishane Hundred Silent Ways',
    priceEur: 60.0,
    concentration: '50% Extrait',
    bodyHex: '#f6f3ec',
    capHex: '#f8f5ef',
    goldHex: '#d4af37',
    mistHex: '#ffe8b8',
    isPorcelain: true,
    fallbackRender: asset('/images/campaign/campaign-caprise-porcelain-3d.webp'),
    notes: { top: 'Тубероза · Праскова', heart: 'Бял жасмин · Гардения', base: 'Ванилия · Сандалово дърво' },
  },
  {
    slug: 'x-by-amira',
    labelTitle: 'Nº X',
    subLabel: 'EXTRAIT DE PARFUM · 50%',
    inspiredBy: 'Kilian Black Phantom',
    priceEur: 75.0,
    concentration: '50% Collector',
    bodyHex: '#07060a',
    capHex: '#09080c',
    goldHex: '#f0cf7b',
    mistHex: '#dca852',
    isCollectorX: true,
    fallbackRender: asset('/images/campaign/campaign-x-by-amira-3d.webp'),
    notes: { top: 'Тъмен ром · Тръстика', heart: 'Черен шоколад · Еспресо', base: 'Карамел · Сандалово дърво' },
  },
  {
    slug: 'elixir-royal',
    labelTitle: 'ELIXIR ROYAL',
    subLabel: 'Extrait de Parfum · 50%',
    inspiredBy: 'Sospiro Erba Pura',
    priceEur: 60.0,
    concentration: '50% Extrait',
    bodyHex: '#0c0a12',
    capHex: '#0d0b14',
    goldHex: '#edd07c',
    mistHex: '#f9df91',
    fallbackRender: asset('/images/campaign/campaign-aoud-elixir-duo-3d.webp'),
    notes: { top: 'Портокал · Бергамот', heart: 'Средиземноморски плодове', base: 'Бял мускус · Ванилия' },
  },
  {
    slug: 'spice-noir',
    labelTitle: 'SPICE NOIR',
    subLabel: 'EXTREME · 50% EXTRAIT',
    inspiredBy: 'Nishane Ani',
    priceEur: 55.0,
    concentration: '50% Extreme',
    bodyHex: '#0d0a0c',
    capHex: '#0d0a0c',
    goldHex: '#e3b85b',
    mistHex: '#e9b263',
    fallbackRender: asset('/images/campaign/hero-amira-prive-3d.webp'),
    notes: { top: 'Джинджифил · Розов пипер', heart: 'Кардамон · Турска роза', base: 'Ванилия · Бензоин · Амбра' },
  },
  {
    slug: 'aoud-intense',
    labelTitle: 'AOUD INTENSE',
    subLabel: 'Extrait de Parfum · 45%',
    inspiredBy: 'Creed Aventus',
    priceEur: 40.0,
    concentration: '45% Extrait',
    bodyHex: '#0a0a0d',
    capHex: '#0a0a0d',
    goldHex: '#dec06c',
    mistHex: '#e6cf8b',
    fallbackRender: asset('/images/campaign/campaign-aoud-elixir-duo-3d.webp'),
    notes: { top: 'Ананас · Бергамот · Касис', heart: 'Бреза · Пачули', base: 'Дъбов мъх · Сива амбра' },
  },
];

function makeFrontFoilTexture(spec: Flacon3DSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1400;
  const ctx = canvas.getContext('2d')!;

  // Base lacquer fill
  ctx.fillStyle = spec.bodyHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical sheen gradient
  const sheen = ctx.createLinearGradient(0, 0, canvas.width, 0);
  if (spec.isPorcelain) {
    sheen.addColorStop(0, 'rgba(215, 206, 190, 0.22)');
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
    sheen.addColorStop(1, 'rgba(210, 200, 184, 0.25)');
  } else {
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.0)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
  }
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Metallic gold gradient for foil typography
  const goldGrad = ctx.createLinearGradient(140, 220, 880, 1180);
  goldGrad.addColorStop(0, '#fff4cf');
  goldGrad.addColorStop(0.35, spec.goldHex);
  goldGrad.addColorStop(0.7, '#b98d28');
  goldGrad.addColorStop(1, '#f4d98d');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = goldGrad;

  // AMIRA wordmark
  ctx.font = '600 132px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('AMIRA', 512, 330);

  // PERFUMES submark
  ctx.font = '600 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('P E R F U M E S', 512, 418);

  // Hairline gold rule
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(320, 472);
  ctx.lineTo(704, 472);
  ctx.stroke();

  // Center fragrance title or iconic Collector Nº X
  if (spec.isCollectorX) {
    ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Nº', 512, 650);
    ctx.font = '600 310px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('X', 512, 825);
  } else {
    const titleSize = spec.labelTitle.length > 9 ? 76 : 98;
    ctx.font = `600 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(spec.labelTitle, 512, 760);
  }

  // Bottom Extrait de Parfum engraving
  ctx.font = '500 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(spec.subLabel, 512, 1185);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export interface Flacon3DInstance {
  spec: Flacon3DSpec;
  root: THREE.Group;
  capGroup: THREE.Group;
  baseCapY: number;
  dispose: () => void;
}

export function buildAmiraFlacon3D(spec: Flacon3DSpec): Flacon3DInstance {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.bodyHex),
    roughness: spec.isPorcelain ? 0.14 : 0.1,
    metalness: spec.isPorcelain ? 0.02 : 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.96,
    envMapIntensity: spec.isPorcelain ? 0.85 : 1.35,
  });
  disposables.push(bodyMat);

  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.goldHex),
    metalness: 0.96,
    roughness: 0.14,
    envMapIntensity: 1.5,
  });
  disposables.push(goldMat);

  // Main rectangular lacquered bottle body (exact AMIRA proportions)
  const bodyGeo = new RoundedBoxGeometry(1.56, 2.15, 0.78, 6, 0.065);
  disposables.push(bodyGeo);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.y = 1.075;
  root.add(bodyMesh);

  // Front embossed gold foil face plate (flush micro-offset)
  const frontTex = makeFrontFoilTexture(spec);
  disposables.push(frontTex);
  const frontMat = new THREE.MeshPhysicalMaterial({
    map: frontTex,
    roughness: 0.16,
    metalness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.25,
  });
  disposables.push(frontMat);

  const frontGeo = new THREE.PlaneGeometry(1.42, 1.98);
  disposables.push(frontGeo);
  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  frontMesh.position.set(0, 1.08, 0.393);
  root.add(frontMesh);

  // Gold neck collar + atomizer spray head (revealed when cap lifts!)
  const collarGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.13, 40);
  disposables.push(collarGeo);
  const collarMesh = new THREE.Mesh(collarGeo, goldMat);
  collarMesh.position.y = 2.21;
  root.add(collarMesh);

  const nozzleGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.28, 32);
  disposables.push(nozzleGeo);
  const nozzleMesh = new THREE.Mesh(nozzleGeo, goldMat);
  nozzleMesh.position.y = 2.38;
  root.add(nozzleMesh);

  // Magnetic Cylindrical Cap with signature double mirror-gold rings
  const capGroup = new THREE.Group();
  const baseCapY = 2.27;
  capGroup.position.y = baseCapY;

  const capBodyGeo = new THREE.CylinderGeometry(0.365, 0.365, 0.68, 48);
  disposables.push(capBodyGeo);
  const capMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.capHex),
    roughness: 0.1,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.35,
  });
  disposables.push(capMat);
  const capMesh = new THREE.Mesh(capBodyGeo, capMat);
  capMesh.position.y = 0.34;
  capGroup.add(capMesh);

  // Top & bottom mirror-gold rings on the cap
  const ringGeo = new THREE.CylinderGeometry(0.372, 0.372, 0.06, 48);
  disposables.push(ringGeo);
  const bottomRing = new THREE.Mesh(ringGeo, goldMat);
  bottomRing.position.y = 0.03;
  capGroup.add(bottomRing);

  const topRing = new THREE.Mesh(ringGeo, goldMat);
  topRing.position.y = 0.66;
  capGroup.add(topRing);

  root.add(capGroup);

  // Center vertically
  root.position.y = -1.35;

  return {
    spec,
    root,
    capGroup,
    baseCapY,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
