"use client";
import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import * as THREE from "three";

const LandscapeTrees: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [woodCollected, setWoodCollected] = useState(0);
  const [rocksCollected, setRocksCollected] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15); // 15 seconds game duration
  const [gameEnded, setGameEnded] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Timer effect
  useEffect(() => {
    if (!gameStarted || gameEnded) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameEnded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameEnded]);

  useEffect(() => {
    const currentMount = mountRef.current;
    const width = currentMount?.clientWidth || window.innerWidth;
    const height = currentMount?.clientHeight || window.innerHeight;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // sky blue

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 30, 60);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    currentMount?.appendChild(renderer.domElement);

    // Add light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(20, 50, 10);
    scene.add(dirLight);

    // Add rocks
    const rocks: THREE.Mesh[] = [];
    const rockCount = 18;
    for (let i = 0; i < rockCount; i++) {
      const x = (Math.random() - 0.5) * 75;
      const z = (Math.random() - 0.5) * 75;
      const y = 0.5 + Math.random() * 0.5; // slightly above ground
      const size = 0.7 + Math.random() * 1.5;
      const rockGeometry = new THREE.IcosahedronGeometry(size, 0);
      const gray = Math.floor(120 + Math.random() * 80);
      const rockMaterial = new THREE.MeshLambertMaterial({ color: (gray << 16) | (gray << 8) | gray });
      const rock = new THREE.Mesh(rockGeometry, rockMaterial);
      rock.position.set(x, y, z);
      rock.rotation.y = Math.random() * Math.PI;
      rock.userData = { collected: false }; // Track if rock has been collected
      scene.add(rock);
      rocks.push(rock);
    }

    // --- Tree game logic ---
    const trees: THREE.Group[] = [];
    const logsMaterial = new THREE.MeshLambertMaterial({ color: 0xdeb887 });
    const logEndMaterial = new THREE.MeshLambertMaterial({ color: 0xf5deb3 });
    const foliageMaterial = new THREE.MeshLambertMaterial({ color: 0x2E8B57 });
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B5A2B });
    const treeCount = 20;
    for (let i = 0; i < treeCount; i++) {
      const x = (Math.random() - 0.5) * 70;
      const z = (Math.random() - 0.5) * 70;
      // Trunk
      const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.5, 4, 8);
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.set(x, 2, z);
      // Foliage
      const foliageGeometry = new THREE.ConeGeometry(2, 6, 8);
      const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
      foliage.position.set(x, 6, z);
      // Group
      const treeGroup = new THREE.Group();
      treeGroup.add(trunk);
      treeGroup.add(foliage);
      treeGroup.position.set(x, 0, z);
      scene.add(treeGroup);
      trees.push(treeGroup);
    }

    // Add a visible grid overlay
    const grid = new THREE.GridHelper(160, 32, 0x444444, 0x888888);
    grid.position.y = 0.05; // slightly above ground to avoid z-fighting
    scene.add(grid);

    // Controls (optional: simple orbit)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevX;
      const deltaY = e.clientY - prevY;
      camera.position.x -= deltaX * 0.2;
      camera.position.z -= deltaY * 0.2;
      camera.lookAt(0, 0, 0);
      prevX = e.clientX;
      prevY = e.clientY;
    };
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);

        // Raycaster for tree and rock clicks
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    function handleClick(event: MouseEvent) {
      // Start game on first click
      if (!gameStarted) {
        setGameStarted(true);
      }

      // Don't allow clicking if game has ended
      if (gameEnded) return;

      // Get pointer position in normalized device coordinates
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      // Check intersection with rocks first
      for (let i = 0; i < rocks.length; i++) {
        const rock = rocks[i];
        if (rock.userData.collected) continue; // Skip already collected rocks
        const intersects = raycaster.intersectObject(rock, false);
        if (intersects.length > 0) {
          // Mark rock as collected
          rock.userData.collected = true;

          // Create rock fragments
          const fragmentCount = 5 + Math.floor(Math.random() * 5); // 5-9 fragments
          const originalPosition = rock.position.clone();
          const originalSize = (rock.geometry as THREE.IcosahedronGeometry).parameters.radius || 1;

          for (let f = 0; f < fragmentCount; f++) {
            const fragmentSize = originalSize * (0.2 + Math.random() * 0.3); // 20-50% of original size
            const fragmentGeometry = new THREE.IcosahedronGeometry(fragmentSize, 0);
            const fragmentMaterial = new THREE.MeshLambertMaterial({
              color: (rock.material as THREE.MeshLambertMaterial).color.clone()
            });
            const fragment = new THREE.Mesh(fragmentGeometry, fragmentMaterial);

            // Position fragments around the original rock position
            fragment.position.copy(originalPosition);
            fragment.position.x += (Math.random() - 0.5) * 2;
            fragment.position.z += (Math.random() - 0.5) * 2;
            fragment.position.y += Math.random() * 1;

            // Add random rotation
            fragment.rotation.set(
              Math.random() * Math.PI * 2,
              Math.random() * Math.PI * 2,
              Math.random() * Math.PI * 2
            );

            // Store velocity for animation
            fragment.userData = {
              velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 5,
                Math.random() * 8 + 2,
                (Math.random() - 0.5) * 5
              ),
              angularVelocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.2,
                (Math.random() - 0.5) * 0.2,
                (Math.random() - 0.5) * 0.2
              ),
              life: 2.0 // 2 seconds lifetime
            };

            scene.add(fragment);
            rocks.push(fragment); // Add to rocks array for cleanup
          }

          // Remove the original rock
          scene.remove(rock);
          setRocksCollected((prev) => prev + 1);
          return; // Exit early to prevent tree collection on same click
        }
      }

      // Check intersection with all tree foliage
      for (let i = 0; i < trees.length; i++) {
        const tree = trees[i];
        // Only if foliage is present
        const foliage = tree.children.find(
          (child) => child instanceof THREE.Mesh && (child.geometry instanceof THREE.ConeGeometry)
        );
        if (!foliage) continue;
        const intersects = raycaster.intersectObject(foliage, false);
        if (intersects.length > 0) {
          // Remove foliage
          tree.remove(foliage);
          // Remove trunk
          const trunk = tree.children.find(
            (child) => child instanceof THREE.Mesh && (child.geometry instanceof THREE.CylinderGeometry)
          );
          if (trunk) tree.remove(trunk);
          // Add logs (stacked cylinders)
          // Center logs at y=2 (where trunk was)
          const logCount = 3;
          const logLength = 2.5;
          const logSpacing = 0.7;
          const totalHeight = (logCount - 1) * logSpacing;
          for (let j = 0; j < logCount; j++) {
            const log = new THREE.Mesh(
              new THREE.CylinderGeometry(0.5, 0.5, logLength, 12),
              [logsMaterial, logEndMaterial, logEndMaterial]
            );
            // Center logs vertically at y=2
            log.position.set(0, 2 - totalHeight / 2 + j * logSpacing, 0);
            log.rotation.z = Math.PI / 2 + (Math.random() - 0.5) * 0.2;
            tree.add(log);
          }
          setWoodCollected((prev) => prev + 3);
          break;
        }
      }
    }
    renderer.domElement.addEventListener("click", handleClick);

    let reqId: number;
    const clock = new THREE.Clock();
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      const deltaTime = clock.getDelta();

      // Animate rock fragments
      for (let i = rocks.length - 1; i >= 0; i--) {
        const rock = rocks[i];
        if (rock.userData.velocity && rock.userData.life !== undefined) {
          // Update position based on velocity
          rock.position.add(rock.userData.velocity.clone().multiplyScalar(deltaTime));

          // Apply gravity
          rock.userData.velocity.y -= 9.8 * deltaTime; // gravity

          // Update rotation
          if (rock.userData.angularVelocity) {
            rock.rotation.x += rock.userData.angularVelocity.x;
            rock.rotation.y += rock.userData.angularVelocity.y;
            rock.rotation.z += rock.userData.angularVelocity.z;
          }

          // Update lifetime
          rock.userData.life -= deltaTime;

          // Fade out effect
          if (rock.userData.life < 0.5) {
            const material = rock.material as THREE.MeshLambertMaterial;
            material.transparent = true;
            material.opacity = rock.userData.life / 0.5; // Fade out over last 0.5 seconds
          }

          // Remove fragment when lifetime is over
          if (rock.userData.life <= 0) {
            scene.remove(rock);
            rock.geometry.dispose();
            (rock.material as THREE.Material).dispose();
            rocks.splice(i, 1);
          }
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      renderer.domElement.removeEventListener("click", handleClick);
      cancelAnimationFrame(reqId);
      renderer.dispose();
      if (currentMount && currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement);
      }
    };
  }, [gameEnded, gameStarted]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <div ref={mountRef} style={{ width: "100vw", height: "100vh", overflow: "hidden" }} />

      {/* Game UI */}
      <div style={{ position: "fixed", top: 20, left: 20, zIndex: 10, background: "rgba(255,255,255,0.9)", padding: "15px 20px", borderRadius: 12, fontWeight: 600, fontSize: 18, color: "#333", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
        <div style={{ marginBottom: 10 }}>
          <label htmlFor="wood-score" style={{ display: 'block', marginBottom: 4, fontSize: 16 }}>Wood Collected:</label>
          <div
            id="wood-score"
            style={{ width: 60, height: 30, fontSize: 18, textAlign: 'center', borderRadius: 4, border: '1px solid #bbb', background: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {woodCollected}
          </div>
        </div>
        <div style={{ marginBottom: 10 }}>
          <label htmlFor="rock-score" style={{ display: 'block', marginBottom: 4, fontSize: 16 }}>Rocks Collected:</label>
          <div
            id="rock-score"
            style={{ width: 60, height: 30, fontSize: 18, textAlign: 'center', borderRadius: 4, border: '1px solid #bbb', background: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {rocksCollected}
          </div>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 4, fontSize: 16 }}>Time Left:</label>
          <div
            style={{
              width: 60,
              height: 30,
              fontSize: 18,
              textAlign: 'center',
              borderRadius: 4,
              border: '1px solid #bbb',
              background: timeLeft <= 10 ? '#ffebee' : '#f9f9f9',
              color: timeLeft <= 10 ? '#d32f2f' : '#333',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: timeLeft <= 10 ? 'bold' : 'normal'
            }}
          >
            {formatTime(timeLeft)}
          </div>
        </div>
        {!gameStarted && (
          <div style={{ marginTop: 10, fontSize: 14, color: '#666', textAlign: 'center' }}>
            Click trees or rocks to start!
          </div>
        )}
      </div>

      {/* End Game Panel */}
      {gameEnded && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 20
        }}>
          <div style={{
            background: 'white',
            padding: '40px',
            borderRadius: '20px',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            maxWidth: '400px',
            width: '90%'
          }}>
                        <h2 style={{ fontSize: '32px', marginBottom: '20px', color: '#333', fontWeight: 'bold' }}>
              Game Over!
            </h2>
            <div style={{ fontSize: '24px', marginBottom: '20px', color: '#666' }}>
              Final Score
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', gap: '15px' }}>
              <div style={{
                flex: 1,
                padding: '15px',
                background: '#e8f5e8',
                borderRadius: '8px',
                border: '2px solid #4caf50',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2e7d32' }}>
                  {woodCollected}
                </div>
                <div style={{ fontSize: '14px', color: '#666' }}>Wood</div>
              </div>
              <div style={{
                flex: 1,
                padding: '15px',
                background: '#f3e5f5',
                borderRadius: '8px',
                border: '2px solid #9c27b0',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#7b1fa2' }}>
                  {rocksCollected}
                </div>
                <div style={{ fontSize: '14px', color: '#666' }}>Rocks</div>
              </div>
            </div>
            <div style={{
              fontSize: '36px',
              fontWeight: 'bold',
              color: '#1976d2',
              marginBottom: '30px',
              padding: '20px',
              background: '#e3f2fd',
              borderRadius: '12px',
              border: '2px solid #2196f3',
              textAlign: 'center'
            }}>
              Total: {woodCollected + rocksCollected} Items
            </div>
            <div style={{ fontSize: '16px', color: '#666', marginBottom: '30px' }}>
              {(woodCollected + rocksCollected) === 0 ? "Better luck next time!" :
               (woodCollected + rocksCollected) < 5 ? "Not bad for a beginner!" :
               (woodCollected + rocksCollected) < 10 ? "Great job collecting resources!" :
               (woodCollected + rocksCollected) < 15 ? "Excellent work, resource gatherer!" :
               "Outstanding! You're a master collector!"}
            </div>
            <button
              onClick={() => window.location.reload()}
              style={{
                background: '#4caf50',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                marginRight: '10px',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#45a049'}
              onMouseOut={(e) => e.currentTarget.style.background = '#4caf50'}
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 right-4 z-10">
        <Link
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block"
        >
          ← Back to Home
        </Link>
      </div>
    </>
  );
};

export default function Page() {
  return <LandscapeTrees />;
}