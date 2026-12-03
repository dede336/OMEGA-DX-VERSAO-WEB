import {
  AmbientLight, AnimationMixer, Box3, DirectionalLight, Group, OrthographicCamera, Scene,
  Sphere, Sprite, SpriteMaterial, SRGBColorSpace, Texture, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import type { Material, Mesh, Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

interface ScanCrystalOptions {
  capsule: string;
  model?: string;
  imageUri?: string;
  size: number;
}

const LOADER = new GLTFLoader();
const TEXTURES = new TextureLoader();
const SECONDS_PER_TURN = 22;

function disposeObject(root: Object3D) {
  const textures = new Set<Texture>();
  const materials = new Set<Material>();
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!(object instanceof Sprite)) mesh.geometry?.dispose();
    if (!mesh.material) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof Texture) textures.add(value);
      }
    }
  });
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
}

async function loadOccupant(model: string | undefined, imageUri: string | undefined, radius: number): Promise<Object3D | undefined> {
  if (model) {
    try {
      const { scene, animations } = await LOADER.loadAsync(model);
      const idle = animations.find((clip) => clip.name.toLowerCase() === 'idle');
      if (idle) {
        const mixer = new AnimationMixer(scene);
        mixer.clipAction(idle).play();
        mixer.setTime(0);
      }
      scene.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(scene, true).getBoundingSphere(new Sphere());
      if (Number.isFinite(bounds.radius) && bounds.radius > 0) {
        const wrapper = new Group();
        wrapper.add(scene);
        scene.position.sub(bounds.center);
        wrapper.scale.setScalar(radius / bounds.radius);
        return wrapper;
      }
      disposeObject(scene);
    } catch {
      // An unavailable 3D model can still be represented by its catalogue image.
    }
  }
  if (!imageUri) return;

  const texture = await TEXTURES.loadAsync(imageUri);
  texture.colorSpace = SRGBColorSpace;
  const aspect = texture.image.width / texture.image.height || 1;
  const side = 2 * radius / Math.hypot(1, aspect);
  const occupant = new Sprite(new SpriteMaterial({
    map: texture, alphaTest: 0.1, transparent: false, toneMapped: false,
  }));
  occupant.scale.set(side * aspect, side, 1);
  return occupant;
}

export function mountScanCrystal(canvas: HTMLCanvasElement, options: ScanCrystalOptions, onReady: (ready: boolean) => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(options.size, options.size, false);
  const scene = new Scene();
  const turntable = new Group();
  const fill = new AmbientLight(0xffffff, 1.8);
  const key = new DirectionalLight(0xffffff, 2.3);
  key.position.set(1, 2, 3);
  scene.add(turntable, fill, key);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
  camera.position.set(0, 0.22, 4);
  camera.lookAt(0, 0, 0);
  turntable.rotation.y = 0.35;
  let disposed = false;
  const release = () => {
    if (disposed) return;
    disposed = true;
    renderer.setAnimationLoop(null);
    disposeObject(turntable);
    renderer.dispose();
    renderer.forceContextLoss();
  };

  void LOADER.loadAsync(options.capsule).then(async ({ scene: capsule }) => {
    if (disposed) {
      disposeObject(capsule);
      return;
    }
    turntable.add(capsule);
    const shell = capsule.getObjectByName('Esfera_azul') ?? capsule.getObjectByName('Esfera azul');
    if (!shell) throw new Error('Scan crystal sphere is missing');
    const shellBox = new Box3().setFromObject(shell, true);
    const shellSize = shellBox.getSize(new Vector3());
    const center = shellBox.getCenter(new Vector3());
    shell.traverse((object) => {
      const material = (object as Mesh).material;
      if (!material) return;
      for (const surface of Array.isArray(material) ? material : [material]) {
        surface.transparent = true;
        surface.opacity = 0.38;
        surface.depthWrite = false;
      }
    });
    const diameter = Math.min(shellSize.x, shellSize.y, shellSize.z);
    const height = new Box3().setFromObject(capsule, true).getSize(new Vector3()).y;
    if (height <= 0 || diameter <= 0) throw new Error('Invalid scan crystal dimensions');
    const occupant = await loadOccupant(options.model, options.imageUri, diameter * 0.43).catch(() => undefined);
    if (disposed) {
      if (occupant) disposeObject(occupant);
      return;
    }
    capsule.position.sub(center);
    if (occupant) turntable.add(occupant);
    turntable.scale.setScalar(1.7 / height);
    renderer.render(scene, camera);
    onReady(true);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start = performance.now();
      let lastFrame = start;
      renderer.setAnimationLoop((now) => {
        if (now - lastFrame < 30) return;
        lastFrame = now;
        turntable.rotation.y = 0.35 + (now - start) * Math.PI * 2 / (SECONDS_PER_TURN * 1000);
        renderer.render(scene, camera);
      });
    }
  }).catch(() => {
    if (!disposed) {
      onReady(false);
      release();
    }
  });

  return release;
}
