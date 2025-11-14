# Minecraft Survival Game

## Overview

This is a Minecraft-style survival game built with React Three Fiber (R3F) for 3D graphics and Express.js for the backend. The game features a voxel-based world where players can build structures, survive against zombies, and manage health and hunger mechanics. The game includes a day-night cycle with zombies spawning at night, block placement and removal mechanics, and audio feedback.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**3D Rendering Engine**: 
- React Three Fiber (@react-three/fiber) for declarative 3D scene management
- Three.js as the underlying WebGL renderer
- @react-three/drei for useful helpers and utilities
- @react-three/postprocessing for visual effects
- GLSL shader support via vite-plugin-glsl

**State Management**:
- Zustand for client-side state management with subscribeWithSelector middleware
- Separate stores for game state (useMinecraftGame), audio (useAudio), and generic game phases (useGame)
- State stored in browser using local storage utilities

**UI Component Library**:
- Radix UI primitives for accessible, unstyled components
- Tailwind CSS for utility-first styling with custom theme configuration
- shadcn/ui pattern with components in client/src/components/ui/
- Custom CSS variables for theming (light/dark mode support)

**Game Architecture**:
- Component-based scene structure with separate components for:
  - Terrain rendering (voxel blocks)
  - Player controls (first-person movement)
  - Block interaction (placement/removal)
  - Combat system (zombie attacks)
  - Day/night cycle and lighting
  - Zombie AI and spawning
  - HUD overlay

**Input Handling**:
- Pointer lock API for mouse-based camera control
- KeyboardControls from drei for movement (WASD/arrow keys)
- Custom key handlers for block selection (number keys) and interaction (mouse clicks)

### Backend Architecture

**Server Framework**: Express.js with TypeScript

**Module System**: ES Modules (type: "module" in package.json)

**Development Setup**:
- Vite middleware mode for development with HMR
- Separate build process for client (Vite) and server (esbuild)
- Runtime error overlay during development

**API Structure**:
- RESTful API pattern with routes prefixed with /api
- Route registration system in server/routes.ts
- Logging middleware for API requests with response capture

**Storage Layer**:
- Abstract storage interface (IStorage) for CRUD operations
- In-memory storage implementation (MemStorage) as default
- Designed to be swapped with database implementation

**Static File Serving**:
- Production: Serves built client from dist/public
- Development: Vite dev server with middleware mode

### Data Storage Solutions

**Database Configuration**:
- Drizzle ORM with PostgreSQL dialect
- Schema defined in shared/schema.ts for type safety across client/server
- Database credentials via DATABASE_URL environment variable
- Migrations stored in ./migrations directory
- Neon serverless PostgreSQL client (@neondatabase/serverless)

**Schema Design**:
- Users table with username/password authentication
- Zod schemas (drizzle-zod) for runtime validation
- Type inference for TypeScript types from schema

**Current State**:
- In-memory storage active by default (MemStorage class)
- Database schema ready but not actively used
- Can be activated by swapping storage implementation

### External Dependencies

**Third-Party Services**:
- Neon Database (serverless PostgreSQL) - configured but not actively connected
- Replit deployment platform (vite plugin for error overlay)

**Asset Loading**:
- Texture files (.png, .jpg) for block types
- Support for 3D models (.gltf, .glb) via vite config
- Audio files (.mp3, .ogg, .wav) for sound effects

**Key Libraries**:
- React Query (@tanstack/react-query) for server state management (configured but minimal usage)
- TanStack form libraries for potential form handling
- date-fns for date manipulation
- nanoid for unique ID generation
- class-variance-authority and clsx for conditional styling

**Font System**:
- Inter font family (@fontsource/inter) loaded globally

**Development Tools**:
- TypeScript for type safety across stack
- Drizzle Kit for database migrations
- PostCSS with Tailwind for CSS processing
- Path aliases (@/ for client/src, @shared/ for shared code)