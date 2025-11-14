import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useMinecraftGame, type BlockType } from "@/lib/stores/useMinecraftGame";
import * as THREE from "three";

export interface DroppedItem {
  id: string;
  blockType: BlockType;
  position: [number, number, number];
  velocity: [number, number, number];
  rotation: number;
}

const BLOCK_COLORS: Record<BlockType, string> = {
  grass: "#7cba3a",
  dirt: "#8B4513",
  stone: "#808080",
  wood: "#8B7355",
  water: "#3399ff",
  air: "transparent",
};

const PICKUP_RANGE = 1.5;
const GRAVITY = 20;
const ITEM_SIZE = 0.3;

export function DroppedItems() {
  const droppedItems = useMinecraftGame((state) => state.droppedItems);
  const playerPosition = useMinecraftGame((state) => state.playerPosition);
  const pickupItem = useMinecraftGame((state) => state.pickupItem);
  const updateDroppedItem = useMinecraftGame((state) => state.updateDroppedItem);
  const getBlock = useMinecraftGame((state) => state.getBlock);
  const phase = useMinecraftGame((state) => state.phase);
  
  useFrame((state, delta) => {
    if (phase !== "playing") return;
    
    const playerPos = new THREE.Vector3(...playerPosition);
    
    droppedItems.forEach((item) => {
      const itemPos = new THREE.Vector3(...item.position);
      
      // Check if player is close enough to pick up
      const distance = itemPos.distanceTo(playerPos);
      if (distance < PICKUP_RANGE) {
        pickupItem(item.id);
        return;
      }
      
      // Apply physics
      let [vx, vy, vz] = item.velocity;
      
      // Apply gravity
      vy -= GRAVITY * delta;
      
      // Update position
      let [x, y, z] = item.position;
      x += vx * delta;
      y += vy * delta;
      z += vz * delta;
      
      // Check ground collision
      const blockBelow = getBlock(Math.round(x), Math.floor(y), Math.round(z));
      if (blockBelow && vy < 0) {
        y = Math.ceil(y);
        vy = 0;
        vx *= 0.8; // Friction
        vz *= 0.8;
      }
      
      // Update rotation
      const newRotation = (item.rotation + delta * 2) % (Math.PI * 2);
      
      updateDroppedItem(item.id, {
        position: [x, y, z],
        velocity: [vx, vy, vz],
        rotation: newRotation,
      });
    });
  });
  
  return (
    <>
      {Array.from(droppedItems.values()).map((item) => (
        <mesh
          key={item.id}
          position={item.position}
          rotation={[0, item.rotation, 0]}
        >
          <boxGeometry args={[ITEM_SIZE, ITEM_SIZE, ITEM_SIZE]} />
          <meshStandardMaterial 
            color={BLOCK_COLORS[item.blockType]} 
            emissive={BLOCK_COLORS[item.blockType]}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
    </>
  );
}
