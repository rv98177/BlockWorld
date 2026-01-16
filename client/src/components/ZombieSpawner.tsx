import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";
import { Zombie } from "./Zombie";

const SPAWN_INTERVAL = 5; // Spawn every 5 seconds at night (faster for testing)
const MAX_ZOMBIES = 20;
const SPAWN_DISTANCE = 15;

export function ZombieSpawner() {
  const zombies = useMinecraftGame((state) => state.zombies);
  const isNight = useMinecraftGame((state) => state.isNight);
  const playerPosition = useMinecraftGame((state) => state.playerPosition);
  const addZombie = useMinecraftGame((state) => state.addZombie);
  const getBlock = useMinecraftGame((state) => state.getBlock);
  const phase = useMinecraftGame((state) => state.phase);
  
  const spawnTimer = useRef(0);
  
  useFrame((state, delta) => {
    if (phase !== "playing") return;
    
    // Only spawn zombies at night
    if (isNight && zombies.size < MAX_ZOMBIES) {
      spawnTimer.current += delta;
      
      if (spawnTimer.current >= SPAWN_INTERVAL) {
        spawnTimer.current = 0;
        
        // Random spawn position around player
        const angle = Math.random() * Math.PI * 2;
        const distance = SPAWN_DISTANCE + Math.random() * 5;
        
        const spawnX = Math.max(-11, Math.min(11, playerPosition[0] + Math.cos(angle) * distance));
        const spawnZ = Math.max(-11, Math.min(11, playerPosition[2] + Math.sin(angle) * distance));
        
        // Find ground level
        let spawnY = 5; // Default spawn height
        for (let y = 20; y >= 0; y--) {
          const block = getBlock(Math.round(spawnX), y, Math.round(spawnZ));
          if (block && block.type !== "air") {
            spawnY = y + 1;
            console.log(`Found ground at y=${spawnY} for zombie spawn`);
            break;
          }
        }
        
        // Create zombie
        const zombieId = `zombie_${Date.now()}_${Math.random()}`;
        addZombie({
          id: zombieId,
          position: [spawnX, spawnY, spawnZ],
          health: 50,
          velocity: [0, 0, 0],
        });
        
        console.log(`Spawned zombie at night: ${zombieId}`);
      }
    }
  });
  
  return (
    <>
      {Array.from(zombies.values()).map((zombie) => (
        <Zombie key={zombie.id} zombie={zombie} />
      ))}
    </>
  );
}
