import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";

export function Menu() {
  const startGame = useMinecraftGame((state) => state.startGame);
  
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-sky-400 to-green-600">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-white mb-4 drop-shadow-lg" style={{ textShadow: "4px 4px 8px rgba(0,0,0,0.5)" }}>
          MINECRAFT
        </h1>
        <h2 className="text-4xl font-bold text-yellow-300 mb-12 drop-shadow-lg">
          Survival Mode
        </h2>
        
        <div className="bg-black/50 backdrop-blur-sm p-8 rounded-lg mb-8">
          <p className="text-white text-xl mb-4">Survive the night. Build. Fight zombies.</p>
          <p className="text-gray-300 text-sm mb-2">⚠️ Zombies spawn at night</p>
          <p className="text-gray-300 text-sm mb-2">❤️ Manage your health and hunger</p>
          <p className="text-gray-300 text-sm">🔨 Build shelters to protect yourself</p>
        </div>
        
        <button
          onClick={startGame}
          className="bg-green-600 hover:bg-green-700 text-white text-2xl font-bold py-4 px-12 rounded-lg transition-all transform hover:scale-105 shadow-2xl"
        >
          START GAME
        </button>
        
        <div className="mt-8 text-white/70 text-sm">
          Click to start, then click again to lock cursor
        </div>
      </div>
    </div>
  );
}
