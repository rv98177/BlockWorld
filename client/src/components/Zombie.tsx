import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useMinecraftGame, type Zombie as ZombieType } from "@/lib/stores/useMinecraftGame";
import * as THREE from "three";

interface ZombieProps {
  zombie: ZombieType;
}

const ZOMBIE_SPEED = 2;
const ZOMBIE_SIZE = 0.8;

export function Zombie({ zombie }: ZombieProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const playerPosition = useMinecraftGame((state) => state.playerPosition);
  const updateZombie = useMinecraftGame((state) => state.updateZombie);
  const getBlock = useMinecraftGame((state) => state.getBlock);
  const phase = useMinecraftGame((state) => state.phase);
  
  const lastAttackTime = useRef(0);
  const ATTACK_COOLDOWN = 1.5;
  const ATTACK_DAMAGE = 10; // Updated from 5
  const ATTACK_RANGE = 1.2;

  const takeDamage = useMinecraftGame((state) => state.takeDamage);
  
  useFrame((state, delta) => {
    if (phase !== "playing" || !meshRef.current) return;
    
    const [px, py, pz] = playerPosition;
    const [zx, zy, zz] = zombie.position;
    
    // Calculate direction to player
    const dx = px - zx;
    // dy is not used for distance in this simplified move logic but kept for future use
    const dz = pz - zz;
    const distance = Math.sqrt(dx * dx + dz * dz);
    
    // Attack player
    const currentTime = state.clock.getElapsedTime();
    if (distance < ATTACK_RANGE && currentTime - lastAttackTime.current > ATTACK_COOLDOWN) {
      takeDamage(ATTACK_DAMAGE);
      lastAttackTime.current = currentTime;
    }

    if (distance > 0.5) {
      // Normalize and move towards player
      const moveX = (dx / distance) * ZOMBIE_SPEED * delta;
      const moveZ = (dz / distance) * ZOMBIE_SPEED * delta;
      
      const newX = zx + moveX;
      const newZ = zz + moveZ;
      
      // Simple collision check
      const blockBelow = getBlock(Math.round(newX), Math.round(zy - 1), Math.round(newZ));
      const blockAt = getBlock(Math.round(newX), Math.round(zy), Math.round(newZ));
      
      // Only move if there's ground below and no block in the way
      if (blockBelow) {
        if (blockAt) {
          // Jump logic: If blocked but can jump over
          const blockAbove = getBlock(Math.round(newX), Math.round(zy + 1), Math.round(newZ));
          if (!blockAbove) {
            updateZombie(zombie.id, {
              position: [newX, zy + 1, newZ],
            });
          }
        } else {
          // Update zombie position normally
          updateZombie(zombie.id, {
            position: [newX, zy, newZ],
          });
        }
        
        // Rotate to face player
        const angle = Math.atan2(dx, dz);
        meshRef.current.rotation.y = angle;
      }
    }
  });
  
  return (
    <mesh
      ref={meshRef}
      position={zombie.position}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[ZOMBIE_SIZE, ZOMBIE_SIZE * 2, ZOMBIE_SIZE]} />
      <meshStandardMaterial color="#2d5016" />
      
      {/* Head */}
      <mesh position={[0, ZOMBIE_SIZE, 0]}>
        <boxGeometry args={[ZOMBIE_SIZE * 0.6, ZOMBIE_SIZE * 0.6, ZOMBIE_SIZE * 0.6]} />
        <meshStandardMaterial color="#3d6026" />
      </mesh>
      
      {/* Eyes */}
      <mesh position={[ZOMBIE_SIZE * 0.2, ZOMBIE_SIZE, ZOMBIE_SIZE * 0.3]}>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
      </mesh>
      <mesh position={[-ZOMBIE_SIZE * 0.2, ZOMBIE_SIZE, ZOMBIE_SIZE * 0.3]}>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
      </mesh>
    </mesh>
  );
}
