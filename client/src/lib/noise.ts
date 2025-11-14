// Simple 2D Perlin-like noise implementation for terrain generation

class SimplexNoise {
  private perm: number[];
  
  constructor(seed: number = Math.random()) {
    this.perm = [];
    for (let i = 0; i < 256; i++) {
      this.perm[i] = i;
    }
    
    // Fisher-Yates shuffle with seed
    let random = this.seededRandom(seed);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [this.perm[i], this.perm[j]] = [this.perm[j], this.perm[i]];
    }
    
    // Duplicate the permutation table
    for (let i = 0; i < 256; i++) {
      this.perm[256 + i] = this.perm[i];
    }
  }
  
  private seededRandom(seed: number) {
    return function() {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  }
  
  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  
  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }
  
  private grad(hash: number, x: number, y: number): number {
    const h = hash & 3;
    const u = h < 2 ? x : y;
    const v = h < 2 ? y : x;
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
  }
  
  noise2D(x: number, y: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    
    x -= Math.floor(x);
    y -= Math.floor(y);
    
    const u = this.fade(x);
    const v = this.fade(y);
    
    const a = this.perm[X] + Y;
    const aa = this.perm[a];
    const ab = this.perm[a + 1];
    const b = this.perm[X + 1] + Y;
    const ba = this.perm[b];
    const bb = this.perm[b + 1];
    
    return this.lerp(v,
      this.lerp(u, this.grad(this.perm[aa], x, y), this.grad(this.perm[ba], x - 1, y)),
      this.lerp(u, this.grad(this.perm[ab], x, y - 1), this.grad(this.perm[bb], x - 1, y - 1))
    );
  }
}

export function generateTerrainHeight(x: number, z: number, noise: SimplexNoise): number {
  // Layer multiple octaves of noise for more natural terrain
  let height = 0;
  let amplitude = 1;
  let frequency = 1;
  const octaves = 4;
  
  for (let i = 0; i < octaves; i++) {
    const sampleX = x * frequency * 0.02;
    const sampleZ = z * frequency * 0.02;
    const noiseValue = noise.noise2D(sampleX, sampleZ);
    height += noiseValue * amplitude;
    
    amplitude *= 0.5;
    frequency *= 2;
  }
  
  // Scale and offset to get reasonable terrain heights
  return Math.floor(4 + height * 6);
}

export function createNoise(seed?: number): SimplexNoise {
  return new SimplexNoise(seed);
}
