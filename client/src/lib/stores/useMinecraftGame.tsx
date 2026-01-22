import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { createNoise, generateTerrainHeight } from "../noise";

export type BlockType = "grass" | "dirt" | "stone" | "wood" | "water" | "air" | "chest";

export interface Item {
  id: string;
  type: "sword" | "pickaxe" | "food";
  name: string;
  value: number; // Damage for sword, speed for pickaxe, hunger for food
}

export interface Chest {
  id: string;
  x: number;
  y: number;
  z: number;
  items: Item[];
}

export interface GameState {
  // Player stats
  health: number;
  maxHealth: number;
  hunger: number;
  maxHunger: number;
  
  // Inventory
  inventory: Record<BlockType, number>;
  items: Item[]; // Tools and food
  selectedBlock: BlockType;
  selectedItem: string | null;
  
  // World state
  blocks: Map<string, Block>;
  zombies: Map<string, Zombie>;
  droppedItems: Map<string, DroppedItem>;
  chests: Map<string, Chest>;
  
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
  respawn: () => void;
  
  // Player actions
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  decreaseHunger: (amount: number) => void;
  eat: (itemId: string) => void;
  
  // Block management
  addBlock: (block: Block) => void;
  removeBlock: (x: number, y: number, z: number) => void;
  getBlock: (x: number, y: number, z: number) => Block | undefined;
  
  // Inventory management
  addToInventory: (blockType: BlockType, count: number) => void;
  removeFromInventory: (blockType: BlockType, count: number) => boolean;
  selectBlock: (blockType: BlockType) => void;
  selectItem: (itemId: string | null) => void;
  
  // Chest management
  openChest: (x: number, y: number, z: number) => void;
  
  // Zombie management
  addZombie: (zombie: Zombie) => void;
  removeZombie: (id: string) => void;
  updateZombie: (id: string, updates: Partial<Zombie>) => void;
  damageZombie: (id: string, damage: number) => void;
  
  // Dropped items
  dropItem: (item: DroppedItem) => void;
  pickupItem: (id: string) => void;
  updateDroppedItem: (id: string, updates: Partial<DroppedItem>) => void;
  dropInventoryItems: () => void;
  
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
      water: 0,
      air: 0,
      chest: 0,
    },
    items: [],
    selectedBlock: "grass",
    selectedItem: null,
    
    // World state
    blocks: new Map(),
    zombies: new Map(),
    droppedItems: new Map(),
    chests: new Map(),
    
    // Time
    gameTime: 0,
    isNight: false,
    
    // Game phase
    phase: "menu",
    
    // Player position
    playerPosition: [0, 5, 0],
    
    // Actions
    startGame: () => {
      // Generate initial terrain with Perlin noise
      const newBlocks = new Map<string, Block>();
      const newChests = new Map<string, Chest>();
      const CHUNK_SIZE = 16;
      const noise = createNoise(12345);
      
      let spawnHeight = 0;
      for (let x = -CHUNK_SIZE; x < CHUNK_SIZE; x++) {
        for (let z = -CHUNK_SIZE; z < CHUNK_SIZE; z++) {
          const height = generateTerrainHeight(x, z, noise);
          if (x === 0 && z === 0) spawnHeight = height;
          
          for (let y = 0; y <= height; y++) {
            let blockType: BlockType = "stone";
            if (y === height) blockType = "grass";
            else if (y >= height - 2) blockType = "dirt";
            
            const key = blockKey(x, y, z);
            newBlocks.set(key, { type: blockType, x, y, z });
          }

          // Generate Trees
          if (x % 5 === 0 && z % 5 === 0 && Math.random() > 0.7) {
            for (let y = height + 1; y <= height + 4; y++) {
              newBlocks.set(blockKey(x, y, z), { type: "wood", x, y, z });
            }
          }
        }
      }

      // Add exactly one chest at spawn
      const chestX = 0;
      const chestY = spawnHeight + 1;
      const chestZ = 2; // Offset slightly from spawn
      const chestId = "starter_chest";
      newBlocks.set(blockKey(chestX, chestY, chestZ), { type: "chest", x: chestX, y: chestY, z: chestZ });
      newChests.set(chestId, {
        id: chestId,
        x: chestX,
        y: chestY,
        z: chestZ,
        items: [
          { id: "starter_sword", type: "sword", name: "Iron Sword", value: 50 },
          { id: "starter_apple", type: "food", name: "Apple", value: 30 }
        ]
      });
      
      set({
        phase: "playing",
        health: 100,
        hunger: 100,
        gameTime: 0,
        zombies: new Map(),
        blocks: newBlocks,
        chests: newChests,
        isNight: false,
        inventory: {
          grass: 20,
          dirt: 20,
          stone: 10,
          wood: 10,
          water: 0,
          air: 0,
          chest: 0,
        },
        items: [],
        selectedItem: null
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
          // Drop inventory items on death
          get().dropInventoryItems();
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
    
    eat: (itemId: string) => {
      set((state) => {
        const item = state.items.find(i => i.id === itemId);
        if (item && item.type === "food") {
          return {
            hunger: Math.min(state.maxHunger, state.hunger + item.value),
            items: state.items.filter(i => i.id !== itemId),
            selectedItem: state.selectedItem === itemId ? null : state.selectedItem
          };
        }
        return {};
      });
    },

    selectItem: (itemId: string | null) => {
      set({ selectedItem: itemId });
    },

    openChest: (x: number, y: number, z: number) => {
      const state = get();
      const chestId = `chest_${x}_${z}`;
      const chest = state.chests.get(chestId);
      if (chest) {
        set((state) => ({
          items: [...state.items, ...chest.items],
          chests: new Map([...state.chests].filter(([id]) => id !== chestId))
        }));
      }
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
          // Drop food when zombie dies
          if (Math.random() > 0.5) {
            const [zx, zy, zz] = zombie.position;
            const foodId = `food_drop_${Date.now()}`;
            set((state) => ({
              items: [...state.items, {
                id: foodId,
                type: "food",
                name: "Rotten Flesh",
                value: 20
              }]
            }));
          }
          get().removeZombie(id);
        } else {
          get().updateZombie(id, { health: newHealth });
        }
      }
    },
    
    // Dropped items management
    dropItem: (item: DroppedItem) => {
      set((state) => {
        const newDroppedItems = new Map(state.droppedItems);
        newDroppedItems.set(item.id, item);
        return { droppedItems: newDroppedItems };
      });
    },
    
    pickupItem: (id: string) => {
      set((state) => {
        const newDroppedItems = new Map(state.droppedItems);
        const item = newDroppedItems.get(id);
        
        if (item) {
          const newInventory = { ...state.inventory };
          newInventory[item.blockType] = (newInventory[item.blockType] || 0) + 1;
          newDroppedItems.delete(id);
          
          return { droppedItems: newDroppedItems, inventory: newInventory };
        }
        
        return {};
      });
    },
    
    updateDroppedItem: (id: string, updates: Partial<DroppedItem>) => {
      set((state) => {
        const newDroppedItems = new Map(state.droppedItems);
        const item = newDroppedItems.get(id);
        if (item) {
          newDroppedItems.set(id, { ...item, ...updates });
        }
        return { droppedItems: newDroppedItems };
      });
    },
    
    dropInventoryItems: () => {
      const state = get();
      const [x, y, z] = state.playerPosition;
      
      let itemCounter = 0;
      Object.entries(state.inventory).forEach(([blockType, count]) => {
        if (count > 0 && blockType !== "air") {
          for (let i = 0; i < count; i++) {
            const angle = (itemCounter / 20) * Math.PI * 2;
            const distance = 2;
            
            get().dropItem({
              id: `dropped_${Date.now()}_${itemCounter}`,
              blockType: blockType as BlockType,
              position: [
                x + Math.cos(angle) * distance,
                y + 1,
                z + Math.sin(angle) * distance,
              ],
              velocity: [
                Math.cos(angle) * 3,
                5,
                Math.sin(angle) * 3,
              ],
              rotation: 0,
            });
            
            itemCounter++;
          }
        }
      });
      
      // Clear inventory after dropping
      set({
        inventory: {
          grass: 0,
          dirt: 0,
          stone: 0,
          wood: 0,
          water: 0,
          air: 0,
          chest: 0,
        },
        items: [],
        selectedItem: null,
      });
    },
    
    // Respawn
    respawn: () => {
      set({
        phase: "playing",
        health: 100,
        hunger: 100,
        playerPosition: [0, 20, 0],
        droppedItems: new Map(),
        items: [],
        selectedItem: null,
        inventory: {
          grass: 20,
          dirt: 20,
          stone: 10,
          wood: 10,
          water: 0,
          air: 0,
          chest: 0,
        },
      });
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
            // Drop inventory items on death
            get().dropInventoryItems();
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
