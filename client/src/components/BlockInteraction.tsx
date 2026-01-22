import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";
import { emitBlockParticles } from "./BlockParticles";
import * as THREE from "three";
import { useAudio } from "@/lib/stores/useAudio";

const BLOCK_COLORS: Record<string, string> = {
  grass: "#7cba3a",
  dirt: "#8B4513",
  stone: "#808080",
  wood: "#8B7355",
  water: "#3399ff",
};

const MAX_REACH = 5;

export function BlockInteraction() {
  const { camera, scene } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  
  const getBlock = useMinecraftGame((state) => state.getBlock);
  const addBlock = useMinecraftGame((state) => state.addBlock);
  const removeBlock = useMinecraftGame((state) => state.removeBlock);
  const selectedBlock = useMinecraftGame((state) => state.selectedBlock);
  const inventory = useMinecraftGame((state) => state.inventory);
  const removeFromInventory = useMinecraftGame((state) => state.removeFromInventory);
  const phase = useMinecraftGame((state) => state.phase);
  
  const playHit = useAudio((state) => state.playHit);
  const playSuccess = useAudio((state) => state.playSuccess);
  
  const zombies = useMinecraftGame((state) => state.zombies);
  const damageZombie = useMinecraftGame((state) => state.damageZombie);
  const openChest = useMinecraftGame((state) => state.openChest);
  const items = useMinecraftGame((state) => state.items);
  const selectedItem = useMinecraftGame((state) => state.selectedItem);
  
  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      if (!document.pointerLockElement || phase !== "playing") return;

      const currentItem = items.find(i => i.id === selectedItem);
      const attackDamage = currentItem?.type === "sword" ? currentItem.value : 25;

      // Check for zombie hits first (left click)
      if (event.button === 0) {
        const direction = new THREE.Vector3();
        camera.getWorldDirection(direction);
        const ray = new THREE.Ray(camera.position, direction);
        
        const zombiesArray = Array.from(zombies.values());
        for (const zombie of zombiesArray) {
          const zombiePos = new THREE.Vector3(...zombie.position);
          const distance = camera.position.distanceTo(zombiePos);
          
          if (distance < MAX_REACH) {
            // Simple bounding box check for zombie
            const box = new THREE.Box3().setFromCenterAndSize(
              zombiePos.clone().add(new THREE.Vector3(0, 0.8, 0)),
              new THREE.Vector3(1, 2, 1)
            );
            
            if (ray.intersectsBox(box)) {
              damageZombie(zombie.id, attackDamage);
              playHit();
              return; // Exit early if we hit a zombie
            }
          }
        }
      }
      
      // Set up raycaster for blocks
      raycaster.current.setFromCamera(new THREE.Vector2(0, 0), camera);
      raycaster.current.far = MAX_REACH;
      
      // Raycast
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      
      // Check each block along the ray
      let hitBlock = false;
      let hitPos: THREE.Vector3 | null = null;
      let hitNormal: THREE.Vector3 | null = null;
      
      for (let distance = 0; distance < MAX_REACH; distance += 0.1) {
        const checkPos = camera.position.clone().add(direction.clone().multiplyScalar(distance));
        const x = Math.round(checkPos.x);
        const y = Math.round(checkPos.y);
        const z = Math.round(checkPos.z);
        
        const block = getBlock(x, y, z);
        
        if (block && block.type !== "air") {
          hitBlock = true;
          hitPos = new THREE.Vector3(x, y, z);
          
          // Calculate normal
          const diff = checkPos.clone().sub(hitPos);
          const absX = Math.abs(diff.x);
          const absY = Math.abs(diff.y);
          const absZ = Math.abs(diff.z);
          
          if (absX > absY && absX > absZ) {
            hitNormal = new THREE.Vector3(Math.sign(diff.x), 0, 0);
          } else if (absY > absX && absY > absZ) {
            hitNormal = new THREE.Vector3(0, Math.sign(diff.y), 0);
          } else {
            hitNormal = new THREE.Vector3(0, 0, Math.sign(diff.z));
          }
          
          break;
        }
      }
      
      if (hitBlock && hitPos) {
        if (event.button === 0) {
          // Left click - remove block
          const block = getBlock(hitPos.x, hitPos.y, hitPos.z);
          if (block) {
            const color = BLOCK_COLORS[block.type] || "#808080";
            emitBlockParticles(hitPos.x, hitPos.y, hitPos.z, color);
            
            if (block.type === "chest") {
              openChest(hitPos.x, hitPos.y, hitPos.z);
            }
          }
          removeBlock(hitPos.x, hitPos.y, hitPos.z);
          playHit();
        } else if (event.button === 2 && hitNormal) {
          // Right click - place block
          if (inventory[selectedBlock] > 0) {
            const placePos = hitPos.clone().add(hitNormal);
            
            // Don't place block where player is standing
            const playerPos = camera.position.clone();
            const distance = placePos.distanceTo(playerPos);
            
            if (distance > 1.5) {
              addBlock({
                type: selectedBlock,
                x: placePos.x,
                y: placePos.y,
                z: placePos.z,
              });
              removeFromInventory(selectedBlock, 1);
              playSuccess();
            }
          }
        }
      }
    };
    
    // Prevent context menu
    const preventContextMenu = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        e.preventDefault();
      }
    };
    
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("contextmenu", preventContextMenu);
    
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("contextmenu", preventContextMenu);
    };
  }, [camera, getBlock, addBlock, removeBlock, selectedBlock, inventory, removeFromInventory, phase, playHit, playSuccess]);
  
  return null;
}
