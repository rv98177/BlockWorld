import { useMinecraftGame, type BlockType } from "@/lib/stores/useMinecraftGame";
import { useAudio } from "@/lib/stores/useAudio";
import { Volume2, VolumeX } from "lucide-react";

const BLOCK_COLORS: Record<BlockType, string> = {
  grass: "#7cba3a",
  dirt: "#8B4513",
  stone: "#808080",
  wood: "#8B7355",
  water: "#3399ff",
  air: "transparent",
};

export function GameHUD() {
  const health = useMinecraftGame((state) => state.health);
  const maxHealth = useMinecraftGame((state) => state.maxHealth);
  const hunger = useMinecraftGame((state) => state.hunger);
  const maxHunger = useMinecraftGame((state) => state.maxHunger);
  const inventory = useMinecraftGame((state) => state.inventory);
  const selectedBlock = useMinecraftGame((state) => state.selectedBlock);
  const selectBlock = useMinecraftGame((state) => state.selectBlock);
  const gameTime = useMinecraftGame((state) => state.gameTime);
  const isNight = useMinecraftGame((state) => state.isNight);
  const zombieCount = useMinecraftGame((state) => state.zombies.size);
  
  const isMuted = useAudio((state) => state.isMuted);
  const toggleMute = useAudio((state) => state.toggleMute);
  
  const healthPercent = (health / maxHealth) * 100;
  const hungerPercent = (hunger / maxHunger) * 100;
  const items = useMinecraftGame((state) => state.items);
  const selectedItem = useMinecraftGame((state) => state.selectedItem);
  const selectItem = useMinecraftGame((state) => state.selectItem);
  const eat = useMinecraftGame((state) => state.eat);
  
  const timeOfDay = isNight ? "Night" : "Day";
  const timeMinutes = Math.floor(gameTime / 60);
  const timeSeconds = Math.floor(gameTime % 60);
  
  const blockTypes: BlockType[] = ["grass", "dirt", "stone", "wood", "water"];
  
  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Top HUD */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
        <div className="bg-black/70 text-white px-6 py-3 rounded-lg backdrop-blur-sm">
          <div className="flex items-center gap-6">
            <div className="text-sm">
              <span className="font-bold">{timeOfDay}</span>
              <span className="ml-2 text-gray-300">
                {timeMinutes}:{timeSeconds.toString().padStart(2, "0")}
              </span>
            </div>
            
            {zombieCount > 0 && (
              <div className="text-sm">
                <span className="text-red-400">Zombies:</span>
                <span className="ml-2 font-bold">{zombieCount}</span>
              </div>
            )}
            
            <button
              onClick={toggleMute}
              className="p-2 hover:bg-white/10 rounded transition-colors"
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Bottom left - Stats */}
      <div className="absolute bottom-4 left-4 space-y-2 pointer-events-auto">
        {/* Health bar */}
        <div className="bg-black/70 px-4 py-2 rounded-lg backdrop-blur-sm">
          <div className="text-white text-sm mb-1">Health</div>
          <div className="w-48 h-6 bg-gray-700 rounded overflow-hidden">
            <div
              className="h-full bg-red-500 transition-all duration-300"
              style={{ width: `${healthPercent}%` }}
            />
          </div>
          <div className="text-white text-xs mt-1">
            {Math.round(health)} / {maxHealth}
          </div>
        </div>
        
        {/* Hunger bar */}
        <div className="bg-black/70 px-4 py-2 rounded-lg backdrop-blur-sm">
          <div className="text-white text-sm mb-1">Hunger</div>
          <div className="w-48 h-6 bg-gray-700 rounded overflow-hidden">
            <div
              className="h-full bg-orange-500 transition-all duration-300"
              style={{ width: `${hungerPercent}%` }}
            />
          </div>
          <div className="text-white text-xs mt-1">
            {Math.round(hunger)} / {maxHunger}
          </div>
        </div>
      </div>
      
      {/* Bottom center - Items/Food Hotbar */}
      {items.length > 0 && (
        <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <div className="bg-black/70 px-4 py-2 rounded-lg backdrop-blur-sm">
            <div className="text-white text-[10px] mb-1 text-center uppercase tracking-wider opacity-60">Items & Food</div>
            <div className="flex gap-2">
              {items.map((item) => {
                const isSelected = item.id === selectedItem;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (isSelected && item.type === "food") {
                        eat(item.id);
                      } else {
                        selectItem(item.id);
                      }
                    }}
                    className={`relative w-12 h-12 rounded flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? "ring-2 ring-yellow-400 bg-yellow-400/20"
                        : "ring-1 ring-gray-600 hover:ring-gray-400 bg-white/5"
                    }`}
                  >
                    <div className="text-[10px] text-white font-bold text-center px-1 leading-tight">
                      {item.name}
                    </div>
                    {item.type === "food" && (isSelected ? (
                      <div className="text-[8px] text-yellow-400 font-bold mt-1 animate-pulse">CLICK AGAIN</div>
                    ) : (
                      <div className="text-[8px] text-orange-400 font-bold mt-1">+{item.value}</div>
                    ))}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      
      {/* Bottom center - Inventory/Hotbar */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
        <div className="bg-black/70 px-4 py-3 rounded-lg backdrop-blur-sm">
          <div className="flex gap-2">
            {blockTypes.map((blockType, index) => {
              const isSelected = blockType === selectedBlock;
              const count = inventory[blockType];
              
              return (
                <button
                  key={blockType}
                  onClick={() => selectBlock(blockType)}
                  className={`relative w-16 h-16 rounded transition-all ${
                    isSelected
                      ? "ring-4 ring-white scale-110"
                      : "ring-2 ring-gray-600 hover:ring-gray-400"
                  }`}
                  style={{ backgroundColor: BLOCK_COLORS[blockType] }}
                >
                  <div className="absolute -top-2 -right-2 bg-white text-black text-xs font-bold px-2 py-0.5 rounded-full min-w-[24px]">
                    {count}
                  </div>
                  <div className="absolute bottom-1 left-1 right-1 text-white text-xs font-bold bg-black/50 rounded px-1 text-center capitalize">
                    {blockType}
                  </div>
                  <div className="absolute top-1 left-1 text-white text-xs font-bold bg-black/50 rounded px-1">
                    {index + 1}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="relative w-8 h-8">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/80 -translate-y-1/2" />
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/80 -translate-x-1/2" />
        </div>
      </div>
      
      {/* Instructions */}
      <div className="absolute top-4 left-4 bg-black/70 text-white px-4 py-3 rounded-lg backdrop-blur-sm text-sm pointer-events-auto">
        <div className="font-bold mb-2">Controls:</div>
        <div className="space-y-1 text-xs">
          <div>WASD - Move</div>
          <div>Space - Jump</div>
          <div>Left Click - Break Block / Attack</div>
          <div>Right Click - Place Block</div>
          <div>1-4 - Select Block</div>
          <div>Mouse - Look Around</div>
        </div>
      </div>
    </div>
  );
}
