import { useMemo, useRef, useEffect } from "react";
import { useMinecraftGame, type Block, type BlockType } from "@/lib/stores/useMinecraftGame";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

export function Terrain() {
  const blocks = useMinecraftGame((state) => state.blocks);
  
  const grassTexture = useTexture("/textures/grass.png");
  const sandTexture = useTexture("/textures/sand.jpg");
  const woodTexture = useTexture("/textures/wood.jpg");
  
  const meshRefs = {
    grass: useRef<THREE.InstancedMesh>(null),
    dirt: useRef<THREE.InstancedMesh>(null),
    stone: useRef<THREE.InstancedMesh>(null),
    wood: useRef<THREE.InstancedMesh>(null),
    chest: useRef<THREE.InstancedMesh>(null),
  };

  const blocksByType = useMemo(() => {
    const grouped: Record<string, Block[]> = { grass: [], dirt: [], stone: [], wood: [], chest: [] };
    blocks.forEach(b => {
      if (grouped[b.type]) grouped[b.type].push(b);
    });
    return grouped;
  }, [blocks]);

  useEffect(() => {
    const tempObject = new THREE.Object3D();
    Object.entries(blocksByType).forEach(([type, items]) => {
      const mesh = meshRefs[type as keyof typeof meshRefs].current;
      if (!mesh) return;
      items.forEach((block, i) => {
        tempObject.position.set(block.x, block.y, block.z);
        tempObject.updateMatrix();
        mesh.setMatrixAt(i, tempObject.matrix);
      });
      mesh.count = items.length;
      mesh.instanceMatrix.needsUpdate = true;
    });
  }, [blocksByType]);

  return (
    <group>
      <instancedMesh ref={meshRefs.grass} args={[undefined, undefined, 4000]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={grassTexture} />
      </instancedMesh>
      <instancedMesh ref={meshRefs.dirt} args={[undefined, undefined, 4000]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#5d4037" />
      </instancedMesh>
      <instancedMesh ref={meshRefs.stone} args={[undefined, undefined, 4000]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#757575" />
      </instancedMesh>
      <instancedMesh ref={meshRefs.wood} args={[undefined, undefined, 1000]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={woodTexture} />
      </instancedMesh>
      <instancedMesh ref={meshRefs.chest} args={[undefined, undefined, 100]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#8d6e63" />
      </instancedMesh>
    </group>
  );
}
