import "./style.css";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

import * as THREE from "three";
// import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import gsap from "gsap";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  25,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 9;

let lastScrollTime = 0;
let scrollCount = 0;

window.addEventListener("wheel", (event) => {
  const now = Date.now();
  if (now - lastScrollTime < 2000) return; // ignore if less than 2s passed
  lastScrollTime = now;

  const direction = event.deltaY > 0 ? "down" : "up";

  const headings = document.querySelectorAll(".heading");

  if (direction === "down") {
    scrollCount = (scrollCount + 1) % 4;
    gsap.to(headings, {
      duration: 1,
      y: `-=${100}%`,
      ease: "power2.inOut",
    });

    gsap.to(spheres.rotation, {
      duration: 1,
      y: `-=${Math.PI / 2}%`,
      ease: "power2.easeInOut",
    });
  } else if (direction === "up") {
    // gsap.to(headings, {
    //   duration: 1,
    //   y: `+=${100}%`,
    //   ease: "power2.inOut",
    // });
    // gsap.to(spheres.rotation, {
    //   duration: 1,
    //   y: `+=${Math.PI / 2}%`,
    //   ease: "power2.easeInOut",
    // });
  }

  if (scrollCount === 0) {
    gsap.to(headings, {
      duration: 1,
      y: `0`,
      ease: "power2.inOut",
    });
  }
});

const canvas = document.querySelector("canvas");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const loader = new RGBELoader();
loader.load(
  "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/rogland_clear_night_1k.hdr",
  function (texture) {
    texture.mapping = THREE.EquirectangularReflectionMapping; // For proper colors
    // scene.background = texture;
    scene.environment = texture;
  }
);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 1);
keyLight.position.set(5, 5, 5);
scene.add(keyLight);

const radius = 1.3;
const segments = 64;
const orbitRadius = 4.5;
const textures = [
  "/csilla/color.png",
  "/earth/map.jpg",
  "/venus/map.jpg",
  "/volcanic/color.png",
];
const spheres = new THREE.Group();

const starTexture = new THREE.TextureLoader().load("/stars.jpg");
starTexture.colorSpace = THREE.SRGBColorSpace; // To fix the colors
const starGeometry = new THREE.SphereGeometry(50, 64, 64);
const starMaterial = new THREE.MeshStandardMaterial({
  map: starTexture,
  side: THREE.BackSide, // Andr ki side
});

const starSphere = new THREE.Mesh(starGeometry, starMaterial);
scene.add(starSphere);

const spheresMesh = [];

for (let i = 0; i < 4; i++) {
  const textureLoader = new THREE.TextureLoader();
  const texture = textureLoader.load(textures[i]);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.SphereGeometry(radius, segments, segments);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
  });

  const sphere = new THREE.Mesh(geometry, material);

  spheresMesh.push(sphere);

  const angle = (i / 4) * (Math.PI * 2);
  sphere.position.x = orbitRadius * Math.cos(angle);
  sphere.position.z = orbitRadius * Math.sin(angle);

  spheres.add(sphere);
}

spheres.rotation.x = 0.1;
spheres.position.y = -1.0;
scene.add(spheres);

// const controls = new OrbitControls(camera, renderer.domElement); // Canvas ke around camera ghumega

// For responsive
window.addEventListener("resize", function (e) {
  camera.aspect = window.innerWidth / window.innerHeight;
  renderer.setSize(window.innerWidth, window.innerHeight); // Setting size of the canvas
  camera.updateProjectionMatrix(); // This is necessary as this controls the object to not to shrink or get wider when screen chnges
});

renderer.render(scene, camera);

const clock = new THREE.Clock();

function animate() {
  window.requestAnimationFrame(animate); // It runs the animate function on every frame

  const delta = clock.getDelta();

  for (let i = 0; i < spheresMesh.length; i++) {
    const sphere = spheresMesh[i];
    sphere.rotation.y += delta * 0.05;
  }
  renderer.render(scene, camera);
}
animate();
