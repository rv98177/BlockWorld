import { useMemo, useRef, useEffect } from "react";
import { useMinecraftGame, type Block, type BlockType } from "@/lib/stores/useMinecraftGame";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

export function Terrain() {
  const blocks = useMinecraftGame((state) => state.blocks);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const grassTexture = useTexture("/textures/grass.png");
  
  // Group blocks for instanced rendering
  const blockArray = useMemo(() => Array.from(blocks.values()), [blocks]);
  
  useEffect(() => {
    if (!meshRef.current) return;
    
    const tempObject = new THREE.Object3D();
    blockArray.forEach((block, i) => {
      tempObject.position.set(block.x, block.y, block.z);
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [blockArray]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, blockArray.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial map={grassTexture} />
    </instancedMesh>
  );
}
