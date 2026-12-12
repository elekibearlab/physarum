import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Color,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/** Same color as --color-bg in styles.css */
const BACKGROUND = 0x05070f;
/** Camera distance, in box edges */
const CAMERA_DISTANCE = 2;
/** Color of the box outline. Dim, so the points stay in front */
const BOX_LINE = 0x2a3550;

export type Stage3D = {
  scene: Scene;
  controls: OrbitControls;
  resize: (width: number, height: number) => void;
  render: () => void;
  zoom: (scale: number) => void;
  dispose: () => void;
};

/**
 * Makes the renderer, a camera that turns around the box, and the box outline.
 * The box is centered on the origin and is `size` units wide, one unit per voxel.
 *
 * @param canvas Where to draw
 * @param size   Voxels along each edge
 */
export function createStage3D(canvas: HTMLCanvasElement, size: number): Stage3D {
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  const scene = new Scene();
  scene.background = new Color(BACKGROUND);

  const camera = new PerspectiveCamera(40, 1, 0.1, size * 20);
  camera.position.set(0.8, 0.5, 1).setLength(size * CAMERA_DISTANCE);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.autoRotateSpeed = 0.8;

  // The outline shows where the box ends; the edges wrap around, so agents leave one side and come back on the other
  const box = new EdgesGeometry(new BoxGeometry(size, size, size));
  const outline = new LineSegments(box, new LineBasicMaterial({ color: BOX_LINE }));
  scene.add(outline);

  // Light only changes the surface (mesh) view; the points glow on their own.
  // One light from the camera side and a dim one from behind, so tubes read as round
  scene.add(new AmbientLight(0xffffff, 0.35));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(1, 1.5, 1);
  const back = new DirectionalLight(0xffffff, 0.6);
  back.position.set(-1, -0.5, -1);
  scene.add(key, back);

  return {
    scene,
    controls,
    resize: (width, height) => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    render: () => {
      controls.update();
      renderer.render(scene, camera);
    },
    zoom: (scale) => {
      camera.position.sub(controls.target).multiplyScalar(scale).add(controls.target);
    },
    dispose: () => {
      controls.dispose();
      box.dispose();
      renderer.dispose();
    },
  };
}
