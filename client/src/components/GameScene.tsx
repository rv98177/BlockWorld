import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import { Suspense } from "react";
import { Terrain } from "./Terrain";
import { Player } from "./Player";
import { BlockInteraction } from "./BlockInteraction";
import { BlockParticles } from "./BlockParticles";
import { ZombieSpawner } from "./ZombieSpawner";
import { Combat } from "./Combat";
import { DayNightCycle } from "./DayNightCycle";
import { GameHUD } from "./GameHUD";

enum Controls {
  forward = "forward",
  back = "back",
  left = "left",
  right = "right",
  jump = "jump",
}

const keyMap = [
  { name: Controls.forward, keys: ["ArrowUp", "KeyW"] },
  { name: Controls.back, keys: ["ArrowDown", "KeyS"] },
  { name: Controls.left, keys: ["ArrowLeft", "KeyA"] },
  { name: Controls.right, keys: ["ArrowRight", "KeyD"] },
  { name: Controls.jump, keys: ["Space"] },
];

export function GameScene() {
  return (
    <KeyboardControls map={keyMap}>
      <Canvas
        shadows
        camera={{
          position: [0, 10, 0],
          fov: 75,
          near: 0.1,
          far: 1000,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#87CEEB"]} />
        <fog attach="fog" args={["#87CEEB", 30, 80]} />
        
        <DayNightCycle />
        
        <Suspense fallback={null}>
          <Terrain />
          <ZombieSpawner />
          <BlockParticles />
        </Suspense>
        
        <Player />
        <BlockInteraction />
        <Combat />
      </Canvas>
      
      <GameHUD />
    </KeyboardControls>
  );
}
