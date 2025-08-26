"use client";
import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import * as THREE from "three";

// Particle class for flocking behavior
class Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  acceleration: THREE.Vector3;
  maxSpeed: number;
  maxForce: number;
  fishSize: number;
  fishType: number;

  constructor(x: number, y: number, z: number) {
    this.position = new THREE.Vector3(x, y, z);
    this.velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 3,
      (Math.random() - 0.5) * 3,
      (Math.random() - 0.5) * 2
    );
    this.acceleration = new THREE.Vector3(0, 0, 0);
    this.maxSpeed = 2.5; // Increased speed for more visible movement
    this.maxForce = 0.08; // Increased steering force
    this.fishSize = 3 + Math.random() * 4; // Size 3-7
    this.fishType = Math.floor(Math.random() * 3); // 3 types of fish
  }

  // Apply force to acceleration
  applyForce(force: THREE.Vector3) {
    this.acceleration.add(force);
  }

  // Separation: steer to avoid crowding local flockmates
  separate(particles: Particle[], desiredSeparation: number): THREE.Vector3 {
    const steer = new THREE.Vector3(0, 0, 0);
    let count = 0;

    for (const other of particles) {
      const distance = this.position.distanceTo(other.position);
      if (distance > 0 && distance < desiredSeparation) {
        const diff = new THREE.Vector3().subVectors(this.position, other.position);
        diff.normalize();
        diff.divideScalar(distance); // Weight by distance
        steer.add(diff);
        count++;
      }
    }

    if (count > 0) {
      steer.divideScalar(count);
      steer.normalize();
      steer.multiplyScalar(this.maxSpeed);
      steer.sub(this.velocity);
      steer.clampLength(0, this.maxForce);
    }

    return steer;
  }

  // Alignment: steer towards the average heading of neighbors
  align(particles: Particle[], neighborDist: number): THREE.Vector3 {
    const sum = new THREE.Vector3(0, 0, 0);
    let count = 0;

    for (const other of particles) {
      const distance = this.position.distanceTo(other.position);
      if (distance > 0 && distance < neighborDist) {
        sum.add(other.velocity);
        count++;
      }
    }

    if (count > 0) {
      sum.divideScalar(count);
      sum.normalize();
      sum.multiplyScalar(this.maxSpeed);
      const steer = new THREE.Vector3().subVectors(sum, this.velocity);
      steer.clampLength(0, this.maxForce);
      return steer;
    }

    return new THREE.Vector3(0, 0, 0);
  }

  // Cohesion: steer to move toward the average position of local flockmates
  cohesion(particles: Particle[], neighborDist: number): THREE.Vector3 {
    const sum = new THREE.Vector3(0, 0, 0);
    let count = 0;

    for (const other of particles) {
      const distance = this.position.distanceTo(other.position);
      if (distance > 0 && distance < neighborDist) {
        sum.add(other.position);
        count++;
      }
    }

    if (count > 0) {
      sum.divideScalar(count);
      return this.seek(sum);
    }

    return new THREE.Vector3(0, 0, 0);
  }

  // Seek a target with arrival behavior (slow down when close)
  seek(target: THREE.Vector3): THREE.Vector3 {
    const desired = new THREE.Vector3().subVectors(target, this.position);
    const distance = desired.length();

    desired.normalize();

    // Arrival behavior - slow down when close to target
    const arrivalRadius = 50; // Start slowing down when within this distance
    if (distance < arrivalRadius) {
      // Map distance to speed (closer = slower)
      const speed = this.maxSpeed * (distance / arrivalRadius);
      desired.multiplyScalar(speed);
    } else {
      desired.multiplyScalar(this.maxSpeed);
    }

    const steer = new THREE.Vector3().subVectors(desired, this.velocity);
    steer.clampLength(0, this.maxForce);
    return steer;
  }

  // Flee from a target
  flee(target: THREE.Vector3): THREE.Vector3 {
    const desired = new THREE.Vector3().subVectors(this.position, target);
    desired.normalize();
    desired.multiplyScalar(this.maxSpeed);

    const steer = new THREE.Vector3().subVectors(desired, this.velocity);
    steer.clampLength(0, this.maxForce);
    return steer;
  }

  // Update particle position
  update() {
    this.velocity.add(this.acceleration);
    this.velocity.clampLength(0, this.maxSpeed);
    this.position.add(this.velocity);
    this.acceleration.multiplyScalar(0); // Reset acceleration
  }

  // Wrap around screen edges
  wrapAround(width: number, height: number) {
    if (this.position.x < -width / 2) this.position.x = width / 2;
    if (this.position.x > width / 2) this.position.x = -width / 2;
    if (this.position.y < -height / 2) this.position.y = height / 2;
    if (this.position.y > height / 2) this.position.y = -height / 2;
    if (this.position.z < -100) this.position.z = 100;
    if (this.position.z > 100) this.position.z = -100;
  }
}

const ParticleMouse: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const [isAttracting, setIsAttracting] = useState(true);

  useEffect(() => {
    const currentMount = mountRef.current;
    const width = currentMount?.clientWidth || window.innerWidth;
    const height = currentMount?.clientHeight || window.innerHeight;
    const scene = new THREE.Scene();

    // Create underwater atmosphere with fog
    scene.fog = new THREE.Fog(0x006994, 50, 300);

    // Underwater gradient background
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d')!;
    const gradient = context.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#001f3f'); // Deep ocean blue at top
    gradient.addColorStop(0.4, '#0074D9'); // Mid ocean blue
    gradient.addColorStop(0.7, '#39CCCC'); // Lighter blue
    gradient.addColorStop(1, '#2ECC40'); // Greenish at bottom
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);

    const backgroundTexture = new THREE.CanvasTexture(canvas);
    scene.background = backgroundTexture;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 100;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setClearColor(0x006994); // Fallback ocean color
    currentMount?.appendChild(renderer.domElement);

    // Add ambient underwater lighting
    const ambientLight = new THREE.AmbientLight(0x4488bb, 0.6);
    scene.add(ambientLight);

    // Add directional light simulating filtered sunlight
    const sunLight = new THREE.DirectionalLight(0x88ccff, 0.8);
    sunLight.position.set(10, 50, 10);
    scene.add(sunLight);

            // Create fish school using individual meshes
    const fishCount = 100; // Reduced count for better performance with meshes
    const flock: Particle[] = [];
    const fishMeshes: THREE.Mesh[] = [];

    // Initialize fish objects and create individual meshes
    for (let i = 0; i < fishCount; i++) {
      const particle = new Particle(
        (Math.random() - 0.5) * width * 0.8,
        (Math.random() - 0.5) * height * 0.8,
        (Math.random() - 0.5) * 150
      );
      flock.push(particle);

      // Create fish mesh geometry (simple ellipsoid)
      const fishGeometry = new THREE.SphereGeometry(particle.fishSize * 0.8, 8, 6);
      fishGeometry.scale(1.5, 1, 0.7); // Make it more fish-like (elongated)

      // Create material based on fish type
      let fishColor: THREE.Color;
      if (particle.fishType === 0) {
        fishColor = new THREE.Color(0x8B4513); // Brown
      } else if (particle.fishType === 1) {
        fishColor = new THREE.Color(0x4169E1); // Royal Blue
      } else {
        fishColor = new THREE.Color(0x708090); // Slate Gray
      }

      const fishMaterial = new THREE.MeshLambertMaterial({
        color: fishColor,
        transparent: true,
        opacity: 0.9
      });

      const fishMesh = new THREE.Mesh(fishGeometry, fishMaterial);
      fishMesh.position.copy(particle.position);

      // Store original color for later reference
      (fishMesh.material as THREE.MeshLambertMaterial).userData = {
        originalColor: fishColor.clone(),
        fishType: particle.fishType
      };

      scene.add(fishMesh);
      fishMeshes.push(fishMesh);
    }

    // Mouse move handler
    const onMouseMove = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.current.x = ((event.clientX - rect.left) / width) * 2 - 1;
      mouse.current.y = -((event.clientY - rect.top) / height) * 2 + 1;
    };
    window.addEventListener("mousemove", onMouseMove);

    // Keyboard handler for spacebar toggle
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        setIsAttracting(prev => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);

      // Mouse position in world coordinates
      const mouseTarget = new THREE.Vector3(
        mouse.current.x * width * 0.5,
        mouse.current.y * height * 0.5,
        0
      );

      // Apply flocking forces to each fish
      for (let i = 0; i < flock.length; i++) {
        const particle = flock[i];

        // Calculate flocking forces
        const separation = particle.separate(flock, 25);
        const alignment = particle.align(flock, 50);
        const cohesion = particle.cohesion(flock, 50);

        // Mouse interaction force
        let mouseForce: THREE.Vector3;
        const distanceToMouse = particle.position.distanceTo(mouseTarget);

        if (isAttracting) {
          // Attraction mode - particles seek the mouse
          mouseForce = particle.seek(mouseTarget);
          mouseForce.multiplyScalar(1.5); // Stronger attraction
        } else {
          // Repulsion mode - particles flee from the mouse
          if (distanceToMouse < 120) { // Larger repulsion radius
            mouseForce = particle.flee(mouseTarget);
            mouseForce.multiplyScalar(2.5); // Stronger repulsion
          } else {
            mouseForce = new THREE.Vector3(0, 0, 0);
          }
        }

        // Weight the forces
        separation.multiplyScalar(2.0);
        alignment.multiplyScalar(1.2);
        cohesion.multiplyScalar(1.0);

        // Add natural swimming motion (slight random movement)
        const naturalSwimming = new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.01
        );

        // Apply all forces
        particle.applyForce(separation);
        particle.applyForce(alignment);
        particle.applyForce(cohesion);
        particle.applyForce(mouseForce);
        particle.applyForce(naturalSwimming);

        // Update particle
        particle.update();
        particle.wrapAround(width, height);
      }

            // Update fish mesh positions and colors
      for (let i = 0; i < flock.length; i++) {
        const particle = flock[i];
        const fishMesh = fishMeshes[i];
        const material = fishMesh.material as THREE.MeshLambertMaterial;

        // Update position
        fishMesh.position.copy(particle.position);

        // Orient fish in direction of movement (simple rotation)
        if (particle.velocity.length() > 0.1) {
          fishMesh.lookAt(
            particle.position.x + particle.velocity.x,
            particle.position.y + particle.velocity.y,
            particle.position.z + particle.velocity.z
          );
        }

        // Update colors based on fish type and mode
        const fishType = particle.fishType;
        const distanceToMouse = particle.position.distanceTo(mouseTarget);
        const proximity = Math.max(0, 1 - distanceToMouse / 100); // 0-1 based on proximity to mouse

        let newColor: THREE.Color;

        if (isAttracting) {
          // Brighter colors when attracted to "food"
          if (fishType === 0) {
            // Orange-brown fish
            newColor = new THREE.Color().setRGB(
              0.6 + proximity * 0.2,
              0.3 + proximity * 0.3,
              0.1 + proximity * 0.1
            );
          } else if (fishType === 1) {
            // Blue fish
            newColor = new THREE.Color().setRGB(
              0.1 + proximity * 0.2,
              0.2 + proximity * 0.3,
              0.6 + proximity * 0.4
            );
          } else {
            // Silver-gray fish
            newColor = new THREE.Color().setRGB(
              0.4 + proximity * 0.3,
              0.4 + proximity * 0.3,
              0.5 + proximity * 0.3
            );
          }
        } else {
          // Darker, more cautious colors when avoiding predator
          if (fishType === 0) {
            // Dark brown
            newColor = new THREE.Color().setRGB(
              0.4 - proximity * 0.2,
              0.2 - proximity * 0.1,
              0.1
            );
          } else if (fishType === 1) {
            // Dark blue
            newColor = new THREE.Color().setRGB(
              0.1,
              0.1 - proximity * 0.05,
              0.4 - proximity * 0.2
            );
          } else {
            // Dark gray (camouflage)
            newColor = new THREE.Color().setRGB(
              0.3 - proximity * 0.1,
              0.3 - proximity * 0.1,
              0.35 - proximity * 0.1
            );
          }
        }

        material.color.copy(newColor);
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      cancelAnimationFrame(reqId);
      renderer.dispose();
      if (currentMount && currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement);
      }
    };
  }, [isAttracting]);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} style={{ width: "100vw", height: "100vh", overflow: "hidden" }} />

            {/* Mode Indicator */}
      <div
        className="absolute top-4 left-4 z-10 px-6 py-3 rounded-lg font-semibold text-lg shadow-lg transition-colors duration-300"
        style={{
          backgroundColor: isAttracting ? 'rgba(0, 150, 200, 0.9)' : 'rgba(200, 50, 50, 0.9)',
          color: 'white',
          border: '2px solid rgba(255, 255, 255, 0.3)'
        }}
      >
        {isAttracting ? '🐟 FEEDING TIME' : '🦈 PREDATOR ALERT'}
      </div>

      {/* Instructions */}
      <div
        className="absolute top-4 right-4 z-10 px-4 py-2 rounded-lg text-sm"
        style={{
          backgroundColor: 'rgba(0, 50, 100, 0.8)',
          color: 'white',
          border: '1px solid rgba(100, 200, 255, 0.5)'
        }}
      >
        Press <kbd className="px-2 py-1 rounded text-xs" style={{backgroundColor: 'rgba(0, 100, 150, 0.8)'}}>SPACE</kbd> to toggle mode
      </div>

      {/* Underwater atmosphere indicator */}
      <div
        className="absolute bottom-4 left-4 z-10 px-4 py-2 rounded-lg text-sm"
        style={{
          backgroundColor: 'rgba(0, 50, 100, 0.7)',
          color: 'rgba(150, 220, 255, 0.9)',
          border: '1px solid rgba(100, 200, 255, 0.3)'
        }}
      >
        🌊 Depth: 30m | School of 100 fish
      </div>
    </div>
  );
};

export default function Page() {
  return (
    <div className="relative w-full h-full">
      <ParticleMouse />
      <div className="absolute bottom-4 right-4 z-10">
        <Link
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}