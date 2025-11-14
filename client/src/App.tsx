import { useEffect } from "react";
import { useMinecraftGame } from "./lib/stores/useMinecraftGame";
import { Menu } from "./components/Menu";
import { GameScene } from "./components/GameScene";
import { GameOver } from "./components/GameOver";
import { SoundManager } from "./components/SoundManager";
import "@fontsource/inter";

function App() {
  const phase = useMinecraftGame((state) => state.phase);
  const selectBlock = useMinecraftGame((state) => state.selectBlock);
  
  // Handle number key selection for blocks
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (phase !== "playing") return;
      
      const blockMap: Record<string, "grass" | "dirt" | "stone" | "wood"> = {
        "1": "grass",
        "2": "dirt",
        "3": "stone",
        "4": "wood",
      };
      
      if (blockMap[e.key]) {
        selectBlock(blockMap[e.key]);
      }
      
      // ESC to exit pointer lock
      if (e.key === "Escape") {
        document.exitPointerLock();
      }
    };
    
    document.addEventListener("keydown", handleKeyPress);
    
    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [phase, selectBlock]);
  
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {phase === "menu" && <Menu />}
      
      {phase === "playing" && <GameScene />}
      
      {phase === "dead" && <GameOver />}
      
      <SoundManager />
    </div>
  );
}

export default App;
