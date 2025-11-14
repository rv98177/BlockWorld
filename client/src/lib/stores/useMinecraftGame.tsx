import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type BlockType = "grass" | "dirt" | "stone" | "wood" | "air";

export interface Block {
  type: BlockType;
  x: number;
  y: number;
  z: number;
}

export interface Zombie {
  id: string;
  position: [number, number, number];
  health: number;
  velocity: [number, number, number];
}

export interface CraftingRecipe {
  id: string;
  name: string;
  requires: { block: BlockType; count: number }[];
  produces: { item: string; count: number };
}

export interface GameState {
  // Player stats
  health: number;
  maxHealth: number;
  hunger: number;
  maxHunger: number;
  
  // Inventory
  inventory: Record<BlockType, number>;
  selectedBlock: BlockType;
  
  // World state
  blocks: Map<string, Block>;
  zombies: Map<string, Zombie>;
  
  // Time
  gameTime: number;
  isNight: boolean;
  
  // Game phase
  phase: "menu" | "playing" | "paused" | "dead";
  
  // Player position (for zombie pathfinding)
  playerPosition: [number, number, number];
  
  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  gameOver: () => void;
  
  // Player actions
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  decreaseHunger: (amount: number) => void;
  eat: (amount: number) => void;
  
  // Block management
  addBlock: (block: Block) => void;
  removeBlock: (x: number, y: number, z: number) => void;
  getBlock: (x: number, y: number, z: number) => Block | undefined;
  
  // Inventory management
  addToInventory: (blockType: BlockType, count: number) => void;
  removeFromInventory: (blockType: BlockType, count: number) => boolean;
  selectBlock: (blockType: BlockType) => void;
  
  // Zombie management
  addZombie: (zombie: Zombie) => void;
  removeZombie: (id: string) => void;
  updateZombie: (id: string, updates: Partial<Zombie>) => void;
  damageZombie: (id: string, damage: number) => void;
  
  // Time management
  updateTime: (deltaTime: number) => void;
  
  // Update player position
  updatePlayerPosition: (position: [number, number, number]) => void;
}

const blockKey = (x: number, y: number, z: number) => 
  `${Math.round(x)},${Math.round(y)},${Math.round(z)}`;

const DAY_NIGHT_CYCLE_DURATION = 60; // 1 minute per full cycle (faster for testing)
const NIGHT_START = 0.5; // Night starts at 50% through the cycle
const HUNGER_DECAY_RATE = 0.3; // Hunger decreases by 0.3 per second

export const useMinecraftGame = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    // Initial player stats
    health: 100,
    maxHealth: 100,
    hunger: 100,
    maxHunger: 100,
    
    // Initial inventory
    inventory: {
      grass: 0,
      dirt: 0,
      stone: 0,
      wood: 0,
      air: 0,
    },
    selectedBlock: "grass",
    
    // World state
    blocks: new Map(),
    zombies: new Map(),
    
    // Time
    gameTime: 0,
    isNight: false,
    
    // Game phase
    phase: "menu",
    
    // Player position
    playerPosition: [0, 5, 0],
    
    // Actions
    startGame: () => {
      // Generate initial terrain
      const newBlocks = new Map<string, Block>();
      const CHUNK_SIZE = 16;
      
      for (let x = -CHUNK_SIZE; x < CHUNK_SIZE; x++) {
        for (let z = -CHUNK_SIZE; z < CHUNK_SIZE; z++) {
          const height = Math.floor(
            2 + 
            Math.sin(x * 0.1) * 2 + 
            Math.cos(z * 0.1) * 2
          );
          
          for (let y = 0; y <= height; y++) {
            let blockType: BlockType;
            
            if (y === height) {
              blockType = "grass";
            } else if (y >= height - 2) {
              blockType = "dirt";
            } else {
              blockType = "stone";
            }
            
            const key = blockKey(x, y, z);
            newBlocks.set(key, {
              type: blockType,
              x,
              y,
              z,
            });
          }
          
          // Add some wood blocks (trees)
          if (Math.random() > 0.97 && height > 2) {
            for (let y = height + 1; y <= height + 4; y++) {
              const key = blockKey(x, y, z);
              newBlocks.set(key, {
                type: "wood",
                x,
                y,
                z,
              });
            }
          }
        }
      }
      
      console.log(`Generated ${newBlocks.size} blocks`);
      
      set({
        phase: "playing",
        health: 100,
        hunger: 100,
        gameTime: 0,
        zombies: new Map(),
        blocks: newBlocks,
        isNight: false,
        inventory: {
          grass: 20,
          dirt: 20,
          stone: 10,
          wood: 10,
          air: 0,
        },
      });
    },
    
    pauseGame: () => {
      set({ phase: "paused" });
    },
    
    resumeGame: () => {
      set({ phase: "playing" });
    },
    
    gameOver: () => {
      set({ phase: "dead" });
    },
    
    // Player actions
    takeDamage: (amount: number) => {
      set((state) => {
        const newHealth = Math.max(0, state.health - amount);
        if (newHealth === 0) {
          return { health: newHealth, phase: "dead" };
        }
        return { health: newHealth };
      });
    },
    
    heal: (amount: number) => {
      set((state) => ({
        health: Math.min(state.maxHealth, state.health + amount),
      }));
    },
    
    decreaseHunger: (amount: number) => {
      set((state) => {
        const newHunger = Math.max(0, state.hunger - amount);
        return { hunger: newHunger };
      });
    },
    
    eat: (amount: number) => {
      set((state) => ({
        hunger: Math.min(state.maxHunger, state.hunger + amount),
      }));
    },
    
    // Block management
    addBlock: (block: Block) => {
      set((state) => {
        const newBlocks = new Map(state.blocks);
        newBlocks.set(blockKey(block.x, block.y, block.z), block);
        return { blocks: newBlocks };
      });
    },
    
    removeBlock: (x: number, y: number, z: number) => {
      set((state) => {
        const newBlocks = new Map(state.blocks);
        const key = blockKey(x, y, z);
        const block = newBlocks.get(key);
        
        if (block && block.type !== "air") {
          // Add to inventory
          const newInventory = { ...state.inventory };
          newInventory[block.type] = (newInventory[block.type] || 0) + 1;
          
          newBlocks.delete(key);
          return { blocks: newBlocks, inventory: newInventory };
        }
        
        return {};
      });
    },
    
    getBlock: (x: number, y: number, z: number) => {
      const state = get();
      return state.blocks.get(blockKey(x, y, z));
    },
    
    // Inventory management
    addToInventory: (blockType: BlockType, count: number) => {
      set((state) => {
        const newInventory = { ...state.inventory };
        newInventory[blockType] = (newInventory[blockType] || 0) + count;
        return { inventory: newInventory };
      });
    },
    
    removeFromInventory: (blockType: BlockType, count: number) => {
      const state = get();
      if ((state.inventory[blockType] || 0) >= count) {
        set((state) => {
          const newInventory = { ...state.inventory };
          newInventory[blockType] -= count;
          return { inventory: newInventory };
        });
        return true;
      }
      return false;
    },
    
    selectBlock: (blockType: BlockType) => {
      set({ selectedBlock: blockType });
    },
    
    // Zombie management
    addZombie: (zombie: Zombie) => {
      set((state) => {
        const newZombies = new Map(state.zombies);
        newZombies.set(zombie.id, zombie);
        return { zombies: newZombies };
      });
    },
    
    removeZombie: (id: string) => {
      set((state) => {
        const newZombies = new Map(state.zombies);
        newZombies.delete(id);
        return { zombies: newZombies };
      });
    },
    
    updateZombie: (id: string, updates: Partial<Zombie>) => {
      set((state) => {
        const newZombies = new Map(state.zombies);
        const zombie = newZombies.get(id);
        if (zombie) {
          newZombies.set(id, { ...zombie, ...updates });
        }
        return { zombies: newZombies };
      });
    },
    
    damageZombie: (id: string, damage: number) => {
      const state = get();
      const zombie = state.zombies.get(id);
      if (zombie) {
        const newHealth = zombie.health - damage;
        if (newHealth <= 0) {
          get().removeZombie(id);
        } else {
          get().updateZombie(id, { health: newHealth });
        }
      }
    },
    
    // Time management
    updateTime: (deltaTime: number) => {
      set((state) => {
        if (state.phase !== "playing") return {};
        
        const newTime = (state.gameTime + deltaTime) % DAY_NIGHT_CYCLE_DURATION;
        const cycleProgress = newTime / DAY_NIGHT_CYCLE_DURATION;
        const wasNight = state.isNight;
        const isNowNight = cycleProgress >= NIGHT_START;
        
        // Decrease hunger over time
        const newHunger = Math.max(0, state.hunger - (HUNGER_DECAY_RATE * deltaTime));
        
        // Take damage if hunger is 0
        let newHealth = state.health;
        if (newHunger === 0) {
          newHealth = Math.max(0, state.health - (2 * deltaTime)); // 2 damage per second when starving
          if (newHealth === 0) {
            return { 
              gameTime: newTime, 
              isNight: isNowNight,
              hunger: newHunger,
              health: newHealth,
              phase: "dead" as const
            };
          }
        }
        
        return { 
          gameTime: newTime, 
          isNight: isNowNight,
          hunger: newHunger,
          health: newHealth,
        };
      });
    },
    
    // Update player position
    updatePlayerPosition: (position: [number, number, number]) => {
      set({ playerPosition: position });
    },
  }))
);
