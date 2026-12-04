import {
  ACESFilmicToneMapping, AnimationMixer, Box3, BoxGeometry, DirectionalLight, Group, HemisphereLight,
  MathUtils, Mesh as FarmMesh, MeshStandardMaterial, MOUSE, TOUCH, PerspectiveCamera, Plane, Quaternion, Raycaster, RingGeometry, Scene, Spherical, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import type { AnimationAction, Bone, Material, Mesh } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Asset } from 'expo-asset';
import type { DigifarmActor, DigifarmDecorationPlacement, DigifarmEgg } from './DigifarmIsland';
import { FARM_SURFACE, inFrontOfHouse, islandCoordinates, islandXZ } from './digifarmPosition';
import { disposeSceneObjects } from './sceneResources';
import { createFarmAtmosphere } from './digifarmAtmosphere';
import { applyFarmSeasonMaterials } from './digifarmSeasonMaterials';
import { FARM_SEASONS } from '@/constants/farmSeasons';
import type { FarmSeason } from '@/constants/farmSeasons';

type Actor = {
  input: DigifarmActor;
  group?: Group;
  body?: Group;
  mixer?: AnimationMixer;
  idle?: AnimationAction;
  walk?: AnimationAction;
  walking: boolean;
  phase: number;
  legs: { bone: Bone; before: Quaternion; sign: number }[];
};

const MIN_DISTANCE = 1.03;
const MAX_DISTANCE = 3.8;
const OVERVIEW_DISTANCE = 2.7;
const FRONT_POLAR = MathUtils.degToRad(70);
const TOP_POLAR = 0.001;
const FRAME_MARGIN = 0.91;

function distanceToFrame(island: Group, center: Vector3, polar: number, verticalFov: number) {
  const forward = new Vector3(0, Math.cos(polar), Math.sin(polar));
  const up = new Vector3(0, Math.sin(polar), -Math.cos(polar));
  const aperture = Math.tan(MathUtils.degToRad(verticalFov) / 2) * FRAME_MARGIN;
  const point = new Vector3();
  let distance = MIN_DISTANCE;
  island.traverse((object) => {
    const mesh = object as Mesh;
    const positions = mesh.isMesh ? mesh.geometry.getAttribute('position') : undefined;
    if (!positions) return;
    for (let index = 0; index < positions.count; index++) {
      point.fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld).sub(center);
      distance = Math.max(distance, point.dot(forward)
        + Math.max(Math.abs(point.x), Math.abs(point.dot(up))) / aperture);
    }
  });
  return distance;
}
const INCUBATOR_HEIGHT = 0.058;
const EGG_HEIGHT = INCUBATOR_HEIGHT * 0.42;
const LOADER = new GLTFLoader();
const assetUri = (id: number) => Asset.fromModule(id).uri;

function mountOnGround(model: Group, height: number) {
  const bounds = new Box3().setFromObject(model, true);
  const center = bounds.getCenter(new Vector3());
  const modelHeight = bounds.max.y - bounds.min.y;
  if (!(modelHeight > 0)) throw new Error('Empty DigiFarm model');
  const group = new Group();
  group.add(model);
  model.position.sub(new Vector3(center.x, bounds.min.y, center.z));
  group.scale.setScalar(height / modelHeight);
  return group;
}

function makeActor(input: DigifarmActor, model: GLTF): Actor {
  const mixer = new AnimationMixer(model.scene);
  const idleClip = model.animations.find((clip) => /^idle$/i.test(clip.name));
  const walkClip = model.animations.find((clip) => /^(walk|walking|move|move2)$/i.test(clip.name))?.clone();
  if (walkClip) {
    walkClip.tracks = walkClip.tracks.filter((track) => !/(^|[.:_])(?:root|prefab|center)\.position$/i.test(track.name));
  }
  const idle = idleClip && mixer.clipAction(idleClip);
  const walk = walkClip?.tracks.length ? mixer.clipAction(walkClip) : undefined;
  idle?.play();
  mixer.update(0);
  const body = mountOnGround(model.scene, input.height);
  const group = new Group();
  group.add(body);
  const position = islandXZ(input.position().x, input.position().y);
  group.position.set(position.x, FARM_SURFACE, position.z);
  const legs: Actor['legs'] = [];
  if (!walk) {
    model.scene.traverse((object) => {
      if (!(object as Bone).isBone || !/(?:thigh|upleg|upperleg|(?:^|_)leg)(?:[_.-]?[lr]|left|right|[_.-]?\d+[_.-]?[lr])$/i.test(object.name)) return;
      const sign = /(?:l|left)$/i.test(object.name) ? 1 : -1;
      legs.push({ bone: object as Bone, before: object.quaternion.clone(), sign });
    });
  }
  return { input, group, body, mixer, idle, walk, legs, phase: 0, walking: false };
}

function updateActor(actor: Actor, dt: number) {
  const { group, body, mixer } = actor;
  if (!group || !body || !mixer) return;
  const pos = actor.input.position();
  const target = islandXZ(pos.x, pos.y);
  const dx = target.x - group.position.x;
  const dz = target.z - group.position.z;
  const moving = Math.hypot(dx, dz) > 0.0001;
  group.position.x = target.x;
  group.position.z = target.z;

  if (moving) {
    const heading = Math.atan2(dx, dz);
    const angle = Math.atan2(Math.sin(heading - group.rotation.y), Math.cos(heading - group.rotation.y));
    group.rotation.y += angle * (1 - Math.exp(-dt * 12));
  }
  if (moving !== actor.walking && actor.walk) {
    if (moving) {
      actor.idle?.fadeOut(0.18);
      actor.walk.reset().setEffectiveWeight(1).fadeIn(0.18).play();
    } else {
      actor.walk.fadeOut(0.18);
      actor.idle?.reset().setEffectiveWeight(1).fadeIn(0.18).play();
    }
  }
  actor.walking = moving;
  for (const { bone, before } of actor.legs) bone.quaternion.copy(before);
  mixer.update(dt);
  if (!actor.walk && moving) actor.phase += dt * 10;
  const stride = moving && !actor.walk ? Math.sin(actor.phase) : 0;
  body.position.y = MathUtils.lerp(body.position.y, Math.abs(stride) * actor.input.height * 0.055, 1 - Math.exp(-dt * 14));
  for (const { bone, before, sign } of actor.legs) {
    before.copy(bone.quaternion);
    bone.rotateX(stride * sign * 0.30);
  }
}

function legacyDecoration(type: string) {
  const group = new Group();
  const road = new MeshStandardMaterial({ color: '#49515b', roughness: 0.92 });
  if (type.startsWith('asfalto_')) {
    const tile = (x: number, z: number, width: number, length: number) => {
      const part = new FarmMesh(new BoxGeometry(width, 0.0012, length), road);
      part.position.set(x, 0.001, z);
      group.add(part);
    };
    const lanes: Record<string, string> = {
      asfalto_curva1: 'NE', asfalto_curva2: 'SE', asfalto_curva3: 'SW', asfalto_curva4: 'NW',
      asfalto_h1: 'WE', asfalto_h2: 'WE', asfalto_v1: 'NS', asfalto_v2: 'NS', asfalto_t: 'NWE',
    };
    const arms = lanes[type] ?? 'WE';
    tile(0, 0, 0.009, 0.013);
    if (arms.includes('N')) tile(0, -0.0112, 0.009, 0.0225);
    if (arms.includes('S')) tile(0, 0.0112, 0.009, 0.0225);
    if (arms.includes('W')) tile(-0.00485, 0, 0.0098, 0.013);
    if (arms.includes('E')) tile(0.00485, 0, 0.0098, 0.013);
  } else if (type.startsWith('fence')) {
    road.color.set('#9b6439');
    const plank = (x: number, y: number, w: number, h: number) => {
      const part = new FarmMesh(new BoxGeometry(w, h, 0.004), road);
      part.position.set(x, y, 0);
      group.add(part);
    };
    for (const x of [-0.013, 0, 0.013]) plank(x, 0.009, 0.004, 0.018);
    for (const y of [0.006, 0.013]) plank(0, y, 0.03, 0.003);
  } else if (type === 'bush') {
    road.color.set('#477d35');
    for (const x of [-0.012, 0, 0.012]) {
      const foliage = new FarmMesh(new SphereGeometry(0.011, 8, 5), road);
      foliage.position.set(x, 0.008, 0);
      group.add(foliage);
    }
  }
  if (!group.children.length) road.dispose();
  return group;
}

export function createDigifarmRenderer(
  canvas: HTMLCanvasElement,
  onError: () => void,
) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const atmosphereGroup = new Group();
  scene.add(atmosphereGroup);
  const atmosphere = createFarmAtmosphere(atmosphereGroup);
  let atmosphereTime = 0;
  let farmHour = 12;
  const seasonUniform = { value: 1 };
  let farmWeather: 'clear' | 'rain' | 'snow' = 'clear';
  const camera = new PerspectiveCamera(34, 1, 0.012, 25);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.screenSpacePanning = true;
  controls.touches.TWO = TOUCH.DOLLY_PAN;
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.minDistance = MIN_DISTANCE;
  controls.maxDistance = MAX_DISTANCE;
  controls.maxPolarAngle = Math.PI / 2;
  controls.target.set(0, 0, 0);
  camera.position.setFromSpherical(new Spherical(OVERVIEW_DISTANCE, MathUtils.degToRad(51), MathUtils.degToRad(28)));
  controls.update();
  const fill = new HemisphereLight('#e7f5ff', '#6e775a', 2.25);
  const sunlight = new DirectionalLight('#fff1db', 2.35);
  sunlight.position.set(-1.5, 3.2, 2.4);
  const nests = new Group();
  const legacy = new Group();
  const previewGroup = new Group();
  const ringMaterial = new MeshStandardMaterial({ color: '#4ade80', transparent: true, opacity: 0.85, depthWrite: false });
  const marker = new FarmMesh(new RingGeometry(0.024, 0.028, 24), ringMaterial);
  marker.rotation.x = -Math.PI / 2;
  marker.position.y = 0.002;
  previewGroup.add(marker);
  previewGroup.visible = false;
  let previewModel: Group | undefined;
  let previewRequest = 0;
  const ground = new Plane(new Vector3(0, 1, 0), -FARM_SURFACE);
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const hit = new Vector3();
  const incubatedEggs: { pivot: Group; offset: number }[] = [];
  let eggTime = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  scene.add(fill, sunlight, nests, legacy, previewGroup);
  let island: Group | undefined;
  const islandBounds = new Box3();
  const viewCenter = new Vector3();
  const panOffset = new Vector3();
  const boundedTarget = new Vector3();
  let overviewDistance = OVERVIEW_DISTANCE;
  let dragPans = false;
  let rotateWhenZoomed = false;

  function updateCameraInteraction() {
    const distance = controls.getDistance();
    const zoom = MathUtils.clamp((overviewDistance - distance) / (overviewDistance - MIN_DISTANCE), 0, 1);
    const shouldPan = !rotateWhenZoomed && (dragPans ? zoom > 0.025 : zoom > 0.06);
    if (shouldPan !== dragPans) {
      dragPans = shouldPan;
      controls.enablePan = shouldPan;
      controls.mouseButtons.LEFT = shouldPan ? MOUSE.PAN : MOUSE.ROTATE;
      controls.touches.ONE = shouldPan ? TOUCH.PAN : TOUCH.ROTATE;
    }
    panOffset.copy(controls.target).sub(viewCenter).clampLength(0, zoom * 0.68);
    boundedTarget.copy(viewCenter).add(panOffset);
    camera.position.add(panOffset.copy(boundedTarget).sub(controls.target));
    controls.target.copy(boundedTarget);
  }
  let islandRequest = 0;
  let nestRequest = 0;
  let disposed = false;
  let frameTime: number | undefined;
  const actors = new Map<string, Actor>();
  const onContextLost = (event: Event) => { event.preventDefault(); onError(); };
  canvas.addEventListener('webglcontextlost', onContextLost);

  function removeActor(actor: Actor) {
    actor.mixer?.stopAllAction();
    if (actor.group) {
      scene.remove(actor.group);
      disposeSceneObjects(actor.group);
    }
  }

  renderer.setAnimationLoop((time: number) => {
    const dt = frameTime === undefined ? 0 : Math.min((time - frameTime) * 0.001, 0.05);
    frameTime = time;
    controls.update();
    updateCameraInteraction();
    camera.updateMatrixWorld();
    actors.forEach((actor) => updateActor(actor, dt));
    eggTime += dt;
    for (const { pivot, offset } of incubatedEggs) {
      const phase = (eggTime + offset) % 3.2;
      const rocking = !reducedMotion.matches && phase < 1.55;
      const envelope = rocking ? Math.sin(Math.PI * phase / 1.55) : 0;
      const sway = Math.sin(phase * 8.5) * envelope;
      pivot.rotation.z = sway * 0.18;
      pivot.rotation.x = sway * 0.07;
      pivot.position.y = INCUBATOR_HEIGHT * 0.24 + EGG_HEIGHT * 0.5
        + Math.abs(sway) * EGG_HEIGHT * 0.075;
    }
    const distance = controls.getDistance();
    const zoomFade = MathUtils.smoothstep(distance, MIN_DISTANCE + 0.025, overviewDistance);
    if (!reducedMotion.matches) atmosphereTime += dt;
    atmosphere.update(atmosphereTime, farmHour, farmWeather, seasonUniform.value, zoomFade, camera);
    renderer.render(scene, camera);
  });

  return {
    pickGround(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.set((clientX - rect.left) / rect.width * 2 - 1, 1 - (clientY - rect.top) / rect.height * 2);
      raycaster.setFromCamera(pointer, camera);
      if (!raycaster.ray.intersectPlane(ground, hit)) return;
      return islandCoordinates(hit.x, hit.z);
    },
    setRotateWhenZoomed(value: boolean) {
      rotateWhenZoomed = value;
      updateCameraInteraction();
    },
    setEditing(editing: boolean) { controls.enabled = !editing; },
    setPreviewPosition(placement?: DigifarmDecorationPlacement & { valid: boolean }) {
      previewGroup.visible = !!placement;
      if (!placement) return;
      const { x, z } = islandXZ(placement.x, placement.y);
      previewGroup.position.set(x, FARM_SURFACE, z);
      previewGroup.rotation.y = -(placement.rotation ?? 0) * Math.PI / 180;
      previewGroup.scale.x = placement.mirrored ? -1 : 1;
      ringMaterial.color.set(placement.valid ? '#4ade80' : '#ef4444');
    },
    async setPreviewModel(type?: string, uri?: string) {
      const id = ++previewRequest;
      if (previewModel) {
        previewGroup.remove(previewModel);
        disposeSceneObjects(previewModel);
        previewModel = undefined;
      }
      if (!type) return;
      const model = uri ? (await LOADER.loadAsync(uri)).scene : legacyDecoration(type);
      if (disposed || id !== previewRequest) { disposeSceneObjects(model); return; }
      if (uri) model.position.y -= FARM_SURFACE;
      previewModel = model;
      previewGroup.add(model);
    },
    setLegacyDecorations(list: readonly DigifarmDecorationPlacement[]) {
      disposeSceneObjects(legacy);
      legacy.clear();
      for (const placement of list) {
        const item = legacyDecoration(placement.type);
        const { x, z } = islandXZ(placement.x, placement.y);
        item.position.set(x, FARM_SURFACE, z);
        item.rotation.y = -(placement.rotation ?? 0) * Math.PI / 180;
        item.scale.x = placement.mirrored ? -1 : 1;
        legacy.add(item);
      }
    },
    resize(size: number) { renderer.setSize(size, size, false); },
    setSeason(season: FarmSeason) { seasonUniform.value = FARM_SEASONS.indexOf(season); },
    setWeather(weather: 'clear' | 'rain' | 'snow') { farmWeather = weather; },
    setHour(hour: number) {
      farmHour = hour;
      const daylight = MathUtils.clamp(Math.min((hour - 4.6) / 2, (20.3 - hour) / 2), 0, 1);
      fill.intensity = 1.05 + daylight * 1.2;
      sunlight.intensity = 0.49 + daylight * 1.86;
    },
    view(mode: 'front' | 'top') {
      const polar = mode === 'front' ? FRONT_POLAR : TOP_POLAR;
      controls.enableDamping = false;
      controls.update();
      if (!island || islandBounds.isEmpty()) {
        viewCenter.set(0, 0, 0);
        overviewDistance = OVERVIEW_DISTANCE;
      } else {
        islandBounds.getCenter(viewCenter);
        overviewDistance = distanceToFrame(island, viewCenter, polar, camera.fov);
      }
      controls.target.copy(viewCenter);
      camera.position.copy(viewCenter).add(new Vector3().setFromSpherical(new Spherical(overviewDistance, polar, 0)));
      controls.update();
      controls.enableDamping = true;
      updateCameraInteraction();
    },
    async setIsland(uri: string) {
      const request = ++islandRequest;
      const { scene: model } = await LOADER.loadAsync(uri);
      if (disposed || request !== islandRequest) { disposeSceneObjects(model); return false; }
      if (island) { scene.remove(island); disposeSceneObjects(island); }
      island = model;
      scene.add(island);
      islandBounds.setFromObject(island);
      atmosphere.setTerrain(island);
      applyFarmSeasonMaterials(island, seasonUniform);
      return true;
    },
    setActors(list: readonly DigifarmActor[]) {
      const ids = new Set(list.map((actor) => actor.id));
      for (const [id, actor] of actors) {
        if (!ids.has(id)) { removeActor(actor); actors.delete(id); }
      }
      for (const input of list) {
        const existing = actors.get(input.id);
        if (existing?.input.asset === input.asset) { existing.input = input; continue; }
        if (existing) removeActor(existing);
        const pending: Actor = { input, walking: false, phase: 0, legs: [] };
        actors.set(input.id, pending);
        void LOADER.loadAsync(assetUri(input.asset)).then((model) => {
          if (disposed || actors.get(input.id) !== pending) { disposeSceneObjects(model.scene); return; }
          try {
            const actor = makeActor(pending.input, model);
            actors.set(input.id, actor);
            if (actor.group) scene.add(actor.group);
          } catch { disposeSceneObjects(model.scene); }
        }).catch(() => { if (actors.get(input.id) === pending) actors.delete(input.id); });
      }
    },
    setNests(asset: number, eggs: readonly DigifarmEgg[], house: DigifarmDecorationPlacement | undefined) {
      const request = ++nestRequest;
      disposeSceneObjects(nests);
      nests.clear();
      incubatedEggs.length = 0;
      if (!house || !eggs.length) return;
      const yaw = -(house.rotation ?? 0) * Math.PI / 180;
      const origin = islandXZ(house.x, house.y);

      eggs.slice(0, 5).forEach((egg, idx) => {
        void Promise.allSettled([LOADER.loadAsync(assetUri(asset)), LOADER.loadAsync(assetUri(egg.asset))]).then(([incubator, digitama]) => {
          if (incubator.status !== 'fulfilled' || digitama.status !== 'fulfilled' || disposed || request !== nestRequest) {
            if (incubator.status === 'fulfilled') disposeSceneObjects(incubator.value.scene);
            if (digitama.status === 'fulfilled') disposeSceneObjects(digitama.value.scene);
            return;
          }
          try {
            const houseOffset = inFrontOfHouse(yaw, idx, Math.min(eggs.length, 5));
            const shell = mountOnGround(incubator.value.scene, INCUBATOR_HEIGHT);
            const inside = mountOnGround(digitama.value.scene, EGG_HEIGHT);
            const group = new Group();
            const eggPivot = new Group();
            inside.position.y = -EGG_HEIGHT * 0.5;
            eggPivot.position.y = INCUBATOR_HEIGHT * 0.24 + EGG_HEIGHT * 0.5;
            eggPivot.add(inside);
            // Render the transparent cover after the opaque egg so the egg remains inside the glass.
            incubator.value.scene.traverse((object) => {
              const surface = (object as { material?: Material }).material;
              if (surface?.transparent) { surface.depthWrite = false; object.renderOrder = 2; }
            });
            group.add(shell, eggPivot);
            group.position.set(origin.x + houseOffset.x, FARM_SURFACE, origin.z + houseOffset.z);
            group.rotation.y = yaw;
            nests.add(group);
            incubatedEggs.push({ pivot: eggPivot, offset: idx * 0.59 });
          } catch {
            disposeSceneObjects(incubator.value.scene);
            disposeSceneObjects(digitama.value.scene);
          }
        });
      });
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      controls.dispose();
      actors.forEach(removeActor);
      actors.clear();
      atmosphere.dispose();
      disposeSceneObjects(scene);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      renderer.dispose();
    },
  };
}
