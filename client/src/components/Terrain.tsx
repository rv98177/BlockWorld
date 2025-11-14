import { useMemo } from "react";
import { useMinecraftGame, type Block, type BlockType } from "@/lib/stores/useMinecraftGame";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

const CHUNK_SIZE = 16;
const WORLD_HEIGHT = 8;

export function Terrain() {
  const blocks = useMinecraftGame((state) => state.blocks);
  
  const grassTexture = useTexture("/textures/grass.png");
  const woodTexture = useTexture("/textures/wood.jpg");
  const sandTexture = useTexture("/textures/sand.jpg");
  
  // Configure textures
  useMemo(() => {
    [grassTexture, woodTexture, sandTexture].forEach((texture) => {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestFilter;
    });
  }, [grassTexture, woodTexture, sandTexture]);
  
  // Group blocks by type for instanced rendering
  const blocksByType = useMemo(() => {
    const grouped: Record<BlockType, Block[]> = {
      grass: [],
      dirt: [],
      stone: [],
      wood: [],
      water: [],
      air: [],
    };
    
    blocks.forEach((block) => {
      if (block.type !== "air") {
        grouped[block.type].push(block);
      }
    });
    
    return grouped;
  }, [blocks]);
  
  return (
    <group>
      {/* Grass blocks */}
      {blocksByType.grass.map((block) => (
        <mesh
          key={`${block.x},${block.y},${block.z}`}
          position={[block.x, block.y, block.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={grassTexture} />
        </mesh>
      ))}
      
      {/* Dirt blocks */}
      {blocksByType.dirt.map((block) => (
        <mesh
          key={`${block.x},${block.y},${block.z}`}
          position={[block.x, block.y, block.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
      ))}
      
      {/* Stone blocks */}
      {blocksByType.stone.map((block) => (
        <mesh
          key={`${block.x},${block.y},${block.z}`}
          position={[block.x, block.y, block.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#808080" />
        </mesh>
      ))}
      
      {/* Wood blocks */}
      {blocksByType.wood.map((block) => (
        <mesh
          key={`${block.x},${block.y},${block.z}`}
          position={[block.x, block.y, block.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={woodTexture} />
        </mesh>
      ))}
      
      {/* Water blocks */}
      {blocksByType.water.map((block) => (
        <mesh
          key={`${block.x},${block.y},${block.z}`}
          position={[block.x, block.y, block.z]}
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial 
            color="#3399ff" 
            transparent 
            opacity={0.6}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
