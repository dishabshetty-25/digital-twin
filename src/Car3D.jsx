import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Car3D({
  speedKmh = 0,
  steeringAngle = 0,
  brake = 0,
  leftIndicator = false,
  rightIndicator = false,
  headlights = false
}) {
  const hostRef = useRef(null);

  const liveRef = useRef({
    speedKmh,
    steeringAngle,
    brake,
    leftIndicator,
    rightIndicator,
    headlights
  });

  useEffect(() => {
    liveRef.current = {
      speedKmh,
      steeringAngle,
      brake,
      leftIndicator,
      rightIndicator,
      headlights
    };
  }, [
    speedKmh,
    steeringAngle,
    brake,
    leftIndicator,
    rightIndicator,
    headlights
  ]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1117");

    const camera = new THREE.PerspectiveCamera(
      35,
      1,
      0.1,
      100
    );

    // Closer camera for a much larger car.
    camera.position.set(5.3, 3.5, 6.4);
    camera.lookAt(0, 0.55, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    host.appendChild(renderer.domElement);

    // Lighting
    scene.add(
      new THREE.HemisphereLight(0xd9eaff, 0x171d25, 2.2)
    );

    const keyLight = new THREE.DirectionalLight(0xffffff, 3);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const orangeLight = new THREE.PointLight(
      0xff7135,
      35,
      12
    );
    orangeLight.position.set(-3, 3, -3);
    scene.add(orangeLight);

    // Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.MeshStandardMaterial({
        color: "#101820",
        roughness: 0.9
      })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.05;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(
      30,
      60,
      0x40566a,
      0x1b2a37
    );

    grid.position.y = -0.035;
    scene.add(grid);

    // Car group
    const car = new THREE.Group();
    car.scale.setScalar(1.2);
    scene.add(car);

    // Materials
    const orange = new THREE.MeshStandardMaterial({
      color: "#f36d2d",
      metalness: 0.55,
      roughness: 0.3
    });

    const dark = new THREE.MeshStandardMaterial({
      color: "#171d24",
      metalness: 0.5,
      roughness: 0.4
    });

    const carbon = new THREE.MeshStandardMaterial({
      color: "#080c11",
      metalness: 0.25,
      roughness: 0.7
    });

    const metal = new THREE.MeshStandardMaterial({
      color: "#b9c5ce",
      metalness: 0.85,
      roughness: 0.25
    });

    const tyreMat = new THREE.MeshStandardMaterial({
      color: "#08090b",
      roughness: 0.95
    });

    const rimMat = new THREE.MeshStandardMaterial({
      color: "#aeb9c3",
      metalness: 0.85,
      roughness: 0.25
    });

    const headMat = new THREE.MeshStandardMaterial({
      color: "#e4f4ff",
      emissive: "#dcefff",
      emissiveIntensity: 0.15
    });

    const amberMat = new THREE.MeshStandardMaterial({
      color: "#ff9a25",
      emissive: "#ff7200",
      emissiveIntensity: 0.1
    });

    const redMat = new THREE.MeshStandardMaterial({
      color: "#7b1515",
      emissive: "#ff1616",
      emissiveIntensity: 0.2
    });

    // Helper functions
    function addBox(parent, size, position, material, rotation) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...size),
        material
      );

      mesh.position.set(...position);

      if (rotation) {
        mesh.rotation.set(...rotation);
      }

      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);

      return mesh;
    }

    function addCylinder(
      parent,
      radius1,
      radius2,
      length,
      position,
      material,
      rotation = [Math.PI / 2, 0, 0],
      segments = 32
    ) {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radius1,
          radius2,
          length,
          segments
        ),
        material
      );

      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);

      return mesh;
    }

    // Main chassis
    addBox(car, [2.9, 0.22, 1.2], [0, 0.48, 0], carbon);

    addBox(car, [2.0, 0.20, 1.05], [0, 0.60, 0], orange);

    // Front nose
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 1.5, 4),
      orange
    );

    nose.rotation.z = -Math.PI / 2;
    nose.position.set(1.65, 0.52, 0);
    nose.scale.set(1, 0.75, 1);
    nose.castShadow = true;
    car.add(nose);

    // Rear body
    addBox(car, [0.85, 0.25, 1], [-1.15, 0.55, 0], dark);

    // OPEN COCKPIT - no canopy hiding the steering wheel
    addBox(car, [0.8, 0.12, 0.72], [-0.05, 0.73, 0], carbon);

    // Cockpit side walls
    addBox(car, [0.75, 0.28, 0.07], [-0.1, 0.83, 0.39], orange);
    addBox(car, [0.75, 0.28, 0.07], [-0.1, 0.83, -0.39], orange);

    // Driver seat
    addBox(car, [0.35, 0.48, 0.42], [-0.55, 0.82, 0], dark);

    // Seat head support
    addBox(car, [0.32, 0.24, 0.45], [-0.78, 1.08, 0], carbon);

    // Dashboard in front of driver
    addBox(car, [0.36, 0.13, 0.55], [0.22, 1.02, 0], dark);

    // VISIBLE STEERING WHEEL
    const steeringAssembly = new THREE.Group();
    steeringAssembly.position.set(0.35, 1.02, 0);
    car.add(steeringAssembly);

    const steeringWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.035, 12, 36),
      metal
    );

    steeringWheel.rotation.y = Math.PI / 2;
    steeringAssembly.add(steeringWheel);

    // Steering wheel centre
    const steeringHub = addCylinder(
      steeringAssembly,
      0.075,
      0.075,
      0.12,
      [0, 0, 0],
      dark,
      [0, Math.PI / 2, 0],
      20
    );

    // Steering spokes
    for (let i = 0; i < 3; i++) {
      const spoke = addBox(
        steeringAssembly,
        [0.035, 0.36, 0.035],
        [0, 0, 0],
        metal
      );

      spoke.rotation.x = (i * Math.PI * 2) / 3;
    }

    // Steering column
    addCylinder(
      car,
      0.035,
      0.035,
      0.45,
      [0.13, 0.90, 0],
      metal,
      [0, 0, Math.PI / 2]
    );

    // Battery pack
    const batteryMat = new THREE.MeshStandardMaterial({
      color: "#28516a",
      metalness: 0.5,
      roughness: 0.35
    });

    addBox(
      car,
      [0.8, 0.27, 0.65],
      [-0.45, 0.35, 0],
      batteryMat
    );

    // Motor housing
    addBox(
      car,
      [0.42, 0.28, 0.58],
      [-1.28, 0.37, 0],
      orange
    );

    // Front and rear wings
    addBox(car, [0.25, 0.09, 2.1], [1.95, 0.35, 0], carbon);
    addBox(car, [0.27, 0.09, 1.9], [-1.95, 0.75, 0], carbon);

    // Wheel assemblies
    const wheels = [];

    const wheelPositions = [
      [1.2, 0.42, 0.95],
      [1.2, 0.42, -0.95],
      [-1.3, 0.42, 0.95],
      [-1.3, 0.42, -0.95]
    ];

    wheelPositions.forEach(([x, y, z], index) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, z);
      car.add(pivot);

      const wheel = new THREE.Group();
      pivot.add(wheel);

      // Tyre
      addCylinder(
        wheel,
        0.40,
        0.40,
        0.25,
        [0, 0, 0],
        tyreMat
      );

      // Rim
      addCylinder(
        wheel,
        0.25,
        0.25,
        0.27,
        [0, 0, 0],
        rimMat
      );

      // Hub
      addCylinder(
        wheel,
        0.085,
        0.085,
        0.29,
        [0, 0, 0],
        dark
      );

      // Five visible spokes
      for (let i = 0; i < 5; i++) {
        const spoke = addBox(
          wheel,
          [0.29, 0.035, 0.035],
          [0, 0, 0],
          metal
        );

        spoke.rotation.z = (i * Math.PI * 2) / 5;
      }

      // Suspension arms
      addCylinder(
        car,
        0.027,
        0.027,
        0.75,
        [x * 0.55, 0.48, z * 0.58],
        metal,
        [0, 0, Math.atan2(z * 0.4, x * 0.4)]
      );

      addCylinder(
        car,
        0.022,
        0.022,
        0.65,
        [x * 0.56, 0.32, z * 0.58],
        orange,
        [0, 0, Math.atan2(-z * 0.35, x * 0.4)]
      );

      wheels.push({
        pivot,
        wheel,
        front: index < 2
      });
    });

    
// HEADLIGHTS, BRAKE LIGHTS AND VISIBLE INDICATORS
const frontLights = [];
const rearLights = [];
const indicators = [];

for (const z of [-0.78, 0.78]) {
  const side = z > 0 ? "right" : "left";

  // Headlights
  const headlight = addBox(
    car,
    [0.10, 0.14, 0.25],
    [2.08, 0.53, z * 0.65],
    headMat
  );

  frontLights.push(headlight);

  // Brake / rear lights
  const tailLight = addBox(
    car,
    [0.10, 0.14, 0.25],
    [-1.85, 0.57, z * 0.65],
    redMat
  );

  rearLights.push(tailLight);

  // Front and rear indicator lights
  for (const x of [2.00, -1.95]) {

    // Black indicator housing
    addBox(
      car,
      [0.18, 0.15, 0.20],
      [x, 0.55, z],
      carbon
    );

    // Separate amber material for each indicator
    const indicatorMaterial =
      new THREE.MeshStandardMaterial({
        color: "#ffad32",
        emissive: "#ff8500",
        emissiveIntensity: 0.05,
        metalness: 0.15,
        roughness: 0.3
      });

    // Large visible amber indicator lens
    const lens = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 20, 16),
      indicatorMaterial
    );

    lens.scale.set(1.15, 0.85, 0.8);
    lens.position.set(x, 0.57, z);
    car.add(lens);

    // Light glow when indicator is ON
    const glow = new THREE.PointLight(
      0xff9b20,
      0,
      3.5,
      2
    );

    glow.position.set(x, 0.62, z);
    car.add(glow);

    indicators.push({
      mesh: lens,
      glow,
      side
    });
  }
}


    // Solar panel visual placeholder
    const solarMat = new THREE.MeshStandardMaterial({
      color: "#123d5b",
      metalness: 0.55,
      roughness: 0.3
    });

    addBox(
      car,
      [0.62, 0.035, 0.65],
      [-0.8, 0.74, 0],
      solarMat
    );

    // Animation
    let frame = 0;
    let animationFrame = 0;
    let disposed = false;

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height, false);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const animate = () => {
      if (disposed) return;

      animationFrame = requestAnimationFrame(animate);
      frame++;

      const data = liveRef.current;

      const steering = THREE.MathUtils.clamp(
        data.steeringAngle,
        -40,
        40
      ) * Math.PI / 180;

      // Wheel steering and rotation
      wheels.forEach(({ pivot, wheel, front }) => {
        if (front) {
          pivot.rotation.y = steering;
        }

        wheel.rotation.z -=
          (data.speedKmh / 3.6) * 0.016 / 0.40;
      });

      // Steering wheel follows steering angle
      steeringAssembly.rotation.x = steering;

      // Small suspension/body movement
      car.position.y =
        0.02 + Math.sin(frame * 0.08) *
        Math.min(0.025, data.speedKmh / 2000);

      // Headlights
      frontLights.forEach(light => {
        light.material.emissiveIntensity =
          data.headlights ? 2.5 : 0.15;
      });

      // Brake lights
      rearLights.forEach(light => {
        light.material.emissiveIntensity =
          data.brake > 2 ? 3 : 0.2;

        light.material.color.set(
          data.brake > 2 ? "#ff2424" : "#7b1515"
        );
      });

      // Indicators
      
// INDICATOR FLASHING ANIMATION
const blink = Math.floor(frame / 30) % 2 === 0;

indicators.forEach(({ mesh, glow, side }) => {
  const active =
    side === "left"
      ? data.leftIndicator
      : data.rightIndicator;

  const illuminated = active && blink;

  mesh.material.emissiveIntensity =
    illuminated ? 3.5 : 0.05;

  mesh.material.color.set(
    illuminated ? "#ffbd45" : "#754315"
  );

  glow.intensity = illuminated ? 3.5 : 0;
});


      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;

      cancelAnimationFrame(animationFrame);
      observer.disconnect();

      scene.traverse(object => {
        if (object.geometry) {
          object.geometry.dispose();
        }

        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      renderer.dispose();

      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="car3d-canvas"
      ref={hostRef}
      aria-label="Interactive 3D electric racing car"
    />
  );
}