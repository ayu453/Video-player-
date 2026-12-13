import * as THREE from 'three';
import { QualityManager } from '../adaptive/QualityManager';

export class ThreeScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  private group = new THREE.Group();
  private quality = new QualityManager();
  private particleGeometry: THREE.BufferGeometry;
  private particleMaterial: THREE.PointsMaterial;
  private observer: ResizeObserver;
  private last = performance.now();
  private raf = 0;
  private appliedTier = '';

  constructor(private host: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.setClearColor(0x000000, 0);
    host.append(this.renderer.domElement);
    this.camera.position.z = 5;

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.35, 2),
      new THREE.MeshPhysicalMaterial({ color: 0x789dff, metalness: 0.5, roughness: 0.2, transmission: 0.25, transparent: true, opacity: 0.86, clearcoat: 1 })
    );
    this.group.add(core);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.012, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0x82eaff, transparent: true, opacity: 0.6 })
    );
    ring.rotation.x = 1.15;
    this.group.add(ring);
    this.scene.add(this.group);

    const positions = Array.from({ length: 180 }, () => [
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 3
    ]).flat();
    this.particleGeometry = new THREE.BufferGeometry();
    this.particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.particleMaterial = new THREE.PointsMaterial({ color: 0xaacaff, size: 0.025, transparent: true, opacity: 0.7 });
    this.scene.add(new THREE.Points(this.particleGeometry, this.particleMaterial));

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
    this.loop();
  }

  motion(x: number, y: number) {
    this.group.rotation.y = x * 0.35;
    this.group.rotation.x = y * 0.25;
  }

  private resize() {
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private applyQuality() {
    const tier = this.quality.tier;
    if (tier === this.appliedTier) return;
    this.appliedTier = tier;
    const ratio = tier === 'ultra' ? Math.min(window.devicePixelRatio || 1, 1.75)
      : tier === 'balanced' ? Math.min(window.devicePixelRatio || 1, 1.25) : 1;
    this.renderer.setPixelRatio(ratio);
    this.particleGeometry.setDrawRange(0, this.quality.particles);
    this.particleMaterial.size = tier === 'eco' ? 0.018 : 0.025;
    this.resize();
  }

  private loop = () => {
    const now = performance.now();
    const delta = now - this.last;
    this.last = now;
    this.quality.sample(delta);
    this.applyQuality();
    this.group.rotation.z += 0.0005;
    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.loop);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    this.scene.traverse(object => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose());
      }
    });
    this.particleGeometry.dispose();
    this.particleMaterial.dispose();
    this.renderer.dispose();
    this.host.replaceChildren();
  }
}
