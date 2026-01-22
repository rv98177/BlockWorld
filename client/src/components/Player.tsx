import { useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";
import * as THREE from "three";

enum Controls {
  forward = "forward",
  back = "back",
  left = "left",
  right = "right",
  jump = "jump",
}

const MOVE_SPEED = 5;
const JUMP_FORCE = 8;
const GRAVITY = 20;
const PLAYER_HEIGHT = 1.7;
const PLAYER_RADIUS = 0.3;

export function Player() {
  const { camera } = useThree();
  const [, getKeys] = useKeyboardControls<Controls>();
  
  const velocity = useRef(new THREE.Vector3());
  const position = useRef(new THREE.Vector3(0, 20, 0));
  const onGround = useRef(false);
  const direction = useRef(new THREE.Vector3());
  const frontVector = useRef(new THREE.Vector3());
  const sideVector = useRef(new THREE.Vector3());
  const initialized = useRef(false);
  
  const getBlock = useMinecraftGame((state) => state.getBlock);
  const updatePlayerPosition = useMinecraftGame((state) => state.updatePlayerPosition);
  const phase = useMinecraftGame((state) => state.phase);
  
  // Initialize player position on ground
  useEffect(() => {
    if (phase === "playing" && !initialized.current) {
      // Find ground level at spawn
      let groundY = 0;
      for (let y = 20; y >= 0; y--) {
        const block = getBlock(0, y, 0);
        if (block && block.type !== "air") {
          groundY = y + 1;
          break;
        }
      }
      position.current.set(0, groundY, 0);
      initialized.current = true;
      console.log("Player spawned at ground level:", groundY);
    }
  }, [phase, getBlock]);
  
  const [isSwinging, setIsSwinging] = useState(false);

  // Pointer lock
  useEffect(() => {
    const handleClick = () => {
      if (phase === "playing") {
        document.body.requestPointerLock();
      }
    };
    
    const handleMouseDown = (e: MouseEvent) => {
      if (document.pointerLockElement && phase === "playing" && e.button === 0) {
        setIsSwinging(true);
        setTimeout(() => setIsSwinging(false), 200);
      }
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("mousedown", handleMouseDown);
    
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("mousedown", handleMouseDown);
      document.exitPointerLock();
    };
  }, [phase]);
  
  // Mouse look
  useEffect(() => {
    let pitch = 0;
    let yaw = 0;
    
    const handleMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement && phase === "playing") {
        const sensitivity = 0.001;
        
        yaw -= event.movementX * sensitivity;
        pitch -= event.movementY * sensitivity;
        
        // Clamp pitch
        pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch));
        
        camera.rotation.set(pitch, yaw, 0, "YXZ");
      }
    };
    
    document.addEventListener("mousemove", handleMouseMove);
    
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [camera, phase]);
  
  // Check collision with blocks
  const checkCollision = (pos: THREE.Vector3) => {
    // Check blocks around player
    for (let x = Math.floor(pos.x - PLAYER_RADIUS); x <= Math.ceil(pos.x + PLAYER_RADIUS); x++) {
      for (let y = Math.floor(pos.y); y <= Math.ceil(pos.y + PLAYER_HEIGHT); y++) {
        for (let z = Math.floor(pos.z - PLAYER_RADIUS); z <= Math.ceil(pos.z + PLAYER_RADIUS); z++) {
          const block = getBlock(x, y, z);
          if (block && block.type !== "air") {
            return true;
          }
        }
      }
    }
    return false;
  };
  
  // Check if on ground
  const checkGround = (pos: THREE.Vector3) => {
    const checkPos = pos.clone();
    checkPos.y -= 0.1;
    return checkCollision(checkPos);
  };
  
  useFrame((state, delta) => {
    if (phase !== "playing") return;
    
    const keys = getKeys();
    
    // Get input direction
    frontVector.current.set(0, 0, Number(keys.back) - Number(keys.forward));
    sideVector.current.set(Number(keys.left) - Number(keys.right), 0, 0);
    
    direction.current
      .subVectors(frontVector.current, sideVector.current)
      .normalize()
      .multiplyScalar(MOVE_SPEED)
      .applyEuler(camera.rotation);
    
    // Apply movement
    const newPos = position.current.clone();
    newPos.x += direction.current.x * delta;
    newPos.z += direction.current.z * delta;
    
    // Check horizontal collision
    if (!checkCollision(newPos)) {
      position.current.x = newPos.x;
      position.current.z = newPos.z;
    }
    
    // Check if on ground
    onGround.current = checkGround(position.current);
    
    // Jump
    if (keys.jump && onGround.current) {
      velocity.current.y = JUMP_FORCE;
    }
    
    // Apply gravity
    if (!onGround.current) {
      velocity.current.y -= GRAVITY * delta;
    } else {
      velocity.current.y = Math.max(0, velocity.current.y);
    }
    
    // Apply vertical velocity
    position.current.y += velocity.current.y * delta;
    
    // Check vertical collision
    if (checkCollision(position.current)) {
      if (velocity.current.y < 0) {
        // Hit ground
        position.current.y = Math.ceil(position.current.y);
        velocity.current.y = 0;
      } else {
        // Hit ceiling
        position.current.y = Math.floor(position.current.y + PLAYER_HEIGHT) - PLAYER_HEIGHT;
        velocity.current.y = 0;
      }
    }
    
    // Update camera
    camera.position.copy(position.current);
    camera.position.y += PLAYER_HEIGHT - 0.2;
    
    // Update player position in game state
    updatePlayerPosition([position.current.x, position.current.y, position.current.z]);
  });
  
  return (
    <group position={[0.5, -0.5, -0.8]} rotation={[0, Math.PI / 4, 0]}>
      <mesh 
        position={[0, isSwinging ? 0.2 : 0, isSwinging ? -0.2 : 0]} 
        rotation={[isSwinging ? -Math.PI / 3 : 0, 0, 0]}
      >
        <boxGeometry args={[0.2, 0.2, 0.6]} />
        <meshStandardMaterial color="#d2b48c" />
      </mesh>
    </group>
  );
}
