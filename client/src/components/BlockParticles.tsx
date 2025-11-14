import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";

interface Particle {
  id: string;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  color: string;
}

interface ParticleEmission {
  position: [number, number, number];
  color: string;
  timestamp: number;
}

let particleCounter = 0;
const particleEmissions: ParticleEmission[] = [];

export function emitBlockParticles(x: number, y: number, z: number, blockColor: string) {
  particleEmissions.push({
    position: [x, y, z],
    color: blockColor,
    timestamp: Date.now(),
  });
}

export function BlockParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);
  
  // Check for new particle emissions
  useEffect(() => {
    const interval = setInterval(() => {
      if (particleEmissions.length > 0) {
        const emission = particleEmissions.shift();
        if (emission) {
          const newParticles: Particle[] = [];
          
          // Create 8-12 particles per block break
          const count = 8 + Math.floor(Math.random() * 5);
          for (let i = 0; i < count; i++) {
            const [x, y, z] = emission.position;
            newParticles.push({
              id: `particle_${particleCounter++}`,
              position: new THREE.Vector3(
                x + (Math.random() - 0.5) * 0.8,
                y + (Math.random() - 0.5) * 0.8,
                z + (Math.random() - 0.5) * 0.8
              ),
              velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 4,
                Math.random() * 6 + 2,
                (Math.random() - 0.5) * 4
              ),
              life: 1,
              maxLife: 0.5 + Math.random() * 0.5,
              color: emission.color,
            });
          }
          
          setParticles(prev => [...prev, ...newParticles]);
        }
      }
    }, 16); // Check every frame
    
    return () => clearInterval(interval);
  }, []);
  
  // Update particles
  useFrame((state, delta) => {
    setParticles(prev => {
      return prev
        .map(particle => {
          // Apply gravity
          particle.velocity.y -= 15 * delta;
          
          // Update position
          particle.position.x += particle.velocity.x * delta;
          particle.position.y += particle.velocity.y * delta;
          particle.position.z += particle.velocity.z * delta;
          
          // Decrease life
          particle.life -= delta;
          
          return particle;
        })
        .filter(particle => particle.life > 0);
    });
  });
  
  return (
    <>
      {particles.map(particle => (
        <mesh
          key={particle.id}
          position={[particle.position.x, particle.position.y, particle.position.z]}
        >
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial
            color={particle.color}
            opacity={particle.life / particle.maxLife}
            transparent
          />
        </mesh>
      ))}
    </>
  );
}
