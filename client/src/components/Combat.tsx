import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";
import { useAudio } from "@/lib/stores/useAudio";
import * as THREE from "three";

const ATTACK_RANGE = 3;
const ATTACK_DAMAGE = 25;
const ZOMBIE_DAMAGE = 10;
const ZOMBIE_ATTACK_RANGE = 2;
const ATTACK_COOLDOWN = 0.5;

export function Combat() {
  const { camera } = useThree();
  const zombies = useMinecraftGame((state) => state.zombies);
  const damageZombie = useMinecraftGame((state) => state.damageZombie);
  const takeDamage = useMinecraftGame((state) => state.takeDamage);
  const playerPosition = useMinecraftGame((state) => state.playerPosition);
  const phase = useMinecraftGame((state) => state.phase);
  
  const playHit = useAudio((state) => state.playHit);
  
  const attackCooldown = useRef(0);
  const zombieAttackCooldowns = useRef<Map<string, number>>(new Map());
  
  useEffect(() => {
    const handleAttack = (event: MouseEvent) => {
      if (!document.pointerLockElement || phase !== "playing") return;
      if (event.button !== 0) return; // Only left click
      
      if (attackCooldown.current > 0) return;
      
      // Get camera direction
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      
      // Check if any zombie is in range and in front of player
      let hit = false;
      zombies.forEach((zombie) => {
        const zombiePos = new THREE.Vector3(...zombie.position);
        const playerPos = new THREE.Vector3(...playerPosition);
        playerPos.y += 1.5; // Eye level
        
        const distance = zombiePos.distanceTo(playerPos);
        
        if (distance <= ATTACK_RANGE) {
          // Check if zombie is in front of player
          const toZombie = zombiePos.clone().sub(playerPos).normalize();
          const dot = direction.dot(toZombie);
          
          if (dot > 0.7) { // About 45 degrees cone
            damageZombie(zombie.id, ATTACK_DAMAGE);
            hit = true;
            console.log(`Hit zombie ${zombie.id} for ${ATTACK_DAMAGE} damage`);
          }
        }
      });
      
      if (hit) {
        playHit();
        attackCooldown.current = ATTACK_COOLDOWN;
      }
    };
    
    document.addEventListener("mousedown", handleAttack);
    
    return () => {
      document.removeEventListener("mousedown", handleAttack);
    };
  }, [camera, zombies, damageZombie, playerPosition, phase, playHit]);
  
  // Update cooldowns and check zombie attacks
  useEffect(() => {
    const interval = setInterval(() => {
      if (phase !== "playing") return;
      
      // Update player attack cooldown
      if (attackCooldown.current > 0) {
        attackCooldown.current = Math.max(0, attackCooldown.current - 0.1);
      }
      
      // Check zombie attacks
      const playerPos = new THREE.Vector3(...playerPosition);
      
      zombies.forEach((zombie) => {
        const zombiePos = new THREE.Vector3(...zombie.position);
        const distance = zombiePos.distanceTo(playerPos);
        
        if (distance <= ZOMBIE_ATTACK_RANGE) {
          const cooldown = zombieAttackCooldowns.current.get(zombie.id) || 0;
          
          if (cooldown <= 0) {
            takeDamage(ZOMBIE_DAMAGE);
            zombieAttackCooldowns.current.set(zombie.id, 2); // 2 second cooldown
            playHit();
            console.log(`Zombie ${zombie.id} attacked player for ${ZOMBIE_DAMAGE} damage`);
          }
        }
      });
      
      // Update zombie cooldowns
      zombieAttackCooldowns.current.forEach((cooldown, id) => {
        if (cooldown > 0) {
          zombieAttackCooldowns.current.set(id, cooldown - 0.1);
        }
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, [zombies, playerPosition, takeDamage, phase, playHit]);
  
  return null;
}
