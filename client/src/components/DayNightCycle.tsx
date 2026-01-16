import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";
import * as THREE from "three";

export function DayNightCycle() {
  const updateTime = useMinecraftGame((state) => state.updateTime);
  const gameTime = useMinecraftGame((state) => state.gameTime);
  const isNight = useMinecraftGame((state) => state.isNight);
  const phase = useMinecraftGame((state) => state.phase);
  
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  
  useFrame((state, delta) => {
    if (phase !== "playing") return;
    
    updateTime(delta);
    
    // Update lighting based on time (60s cycle)
    const dayProgress = (gameTime % 60) / 60;
    
    if (sunRef.current && ambientRef.current) {
      // Sun position (rotates around the world)
      const sunAngle = dayProgress * Math.PI * 2;
      const sunDistance = 50;
      sunRef.current.position.set(
        Math.cos(sunAngle) * sunDistance,
        Math.sin(sunAngle) * sunDistance,
        0
      );
      
      // Lighting intensity
      if (isNight) {
        sunRef.current.intensity = 0.4; // Increased from 0.2
        ambientRef.current.intensity = 0.3; // Increased from 0.1
      } else {
        sunRef.current.intensity = 1;
        ambientRef.current.intensity = 0.5;
      }
    }
  });
  
  return (
    <>
      <directionalLight
        ref={sunRef}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-camera-near={0.1}
        shadow-camera-far={100}
      />
      <ambientLight ref={ambientRef} />
    </>
  );
}
