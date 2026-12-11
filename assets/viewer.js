// One WebGL renderer for the whole page. It draws a model off screen and copies the picture into the
// small 2D canvas of whichever card asked for it, so thirty cards cost one WebGL context, not thirty.
// tools/make-models.html uses the same stage to take the thumbnails, so they match the live view.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const DEFAULT_VIEW = { yaw: -0.5, pitch: 0.3 };
const FOV = 30, DISTANCE = 2.9, FIT_RADIUS = 0.64;

export function webglWorks() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); }
  catch { return false; }
}

export class Stage {
  constructor(size = 1024) {
    this.size = size;
    this.canvas = document.createElement("canvas");
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(size, size, false);
    this.renderer.setScissorTest(true);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 20);
    this.camera.position.set(0, 0, DISTANCE);
    // The same plain lights as the copy-paste snippet, so a model looks here as it will on your page.
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7fb0, 1.7));
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-2.5, 3.5, 5);
    const rim = new THREE.DirectionalLight(0xc9b3ff, 1.4); rim.position.set(4, 2, -3);
    this.scene.add(key, rim);
    this.tilt = new THREE.Group();
    this.scene.add(this.tilt);
    this.loader = new GLTFLoader();
    this.lost = false;
    this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.lost = true; });
    this.canvas.addEventListener("webglcontextrestored", () => { this.lost = false; });
  }

  // Loads a .glb and returns it wrapped so that it fills the view whatever its shape.
  async load(url) {
    const gltf = await this.loader.loadAsync(url);
    // The smallest ball around the middle of the model that holds every point of it.
    const sphere = new THREE.Sphere(new THREE.Box3().setFromObject(gltf.scene).getCenter(new THREE.Vector3()), 0), p = new THREE.Vector3();
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const at = o.geometry.attributes.position;
      for (let i = 0; i < at.count; i++) sphere.radius = Math.max(sphere.radius, p.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).distanceTo(sphere.center));
    });
    const k = FIT_RADIUS / (sphere.radius || 1);
    gltf.scene.scale.setScalar(k);
    gltf.scene.position.copy(sphere.center).multiplyScalar(-k);
    const spin = new THREE.Group(); spin.add(gltf.scene);
    let triangles = 0, meshes = 0; const materials = new Map();
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      meshes++; triangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
      materials.set(o.material.name, o.material);
    });
    const primary = materials.get("Primary");
    return { spin, triangles, meshes, materials, primary, original: primary && { color: primary.color.clone(), emissive: primary.emissive.clone(), vertexColors: primary.vertexColors } };
  }

  // null puts the model's own colours back.
  recolor(model, hex) {
    const m = model.primary; if (!m) return;
    if (hex == null) { m.color.copy(model.original.color); m.emissive.copy(model.original.emissive); m.vertexColors = model.original.vertexColors; }
    else { m.color.set(hex); m.vertexColors = false; if (model.original.emissive.getHex()) m.emissive.set(hex).multiplyScalar(0.4); }
    m.needsUpdate = true;
  }

  // Draws the model into a 2D canvas at that canvas's own pixel size.
  draw(model, view, target) {
    if (this.lost) return false;
    const w = Math.min(target.width, this.size), h = Math.min(target.height, this.size);
    if (!w || !h) return false;
    const aspect = w / h, half = Math.tan((FOV / 2) * Math.PI / 180);
    this.camera.fov = (2 * Math.atan(aspect < 1 ? half / aspect : half) * 180) / Math.PI;
    this.camera.aspect = aspect; this.camera.updateProjectionMatrix();
    model.spin.rotation.y = view.yaw; this.tilt.rotation.x = view.pitch;
    this.tilt.add(model.spin);
    this.renderer.setViewport(0, 0, w, h); this.renderer.setScissor(0, 0, w, h);
    this.renderer.render(this.scene, this.camera);
    this.tilt.remove(model.spin);
    const ctx = target.getContext("2d");
    ctx.clearRect(0, 0, target.width, target.height);
    ctx.drawImage(this.canvas, 0, this.size - h, w, h, 0, 0, target.width, target.height);
    return true;
  }
}
