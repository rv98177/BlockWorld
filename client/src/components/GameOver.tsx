import { useMinecraftGame } from "@/lib/stores/useMinecraftGame";

export function GameOver() {
  const startGame = useMinecraftGame((state) => state.startGame);
  const gameTime = useMinecraftGame((state) => state.gameTime);
  const zombieKills = useMinecraftGame((state) => state.zombies.size);
  
  const survivalTime = Math.floor(gameTime);
  const minutes = Math.floor(survivalTime / 60);
  const seconds = survivalTime % 60;
  
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-red-500 mb-8 drop-shadow-lg">
          YOU DIED
        </h1>
        
        <div className="bg-black/70 p-8 rounded-lg mb-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Game Statistics</h2>
          <div className="space-y-2 text-lg">
            <p>
              Survival Time: <span className="font-bold text-yellow-300">
                {minutes}m {seconds}s
              </span>
            </p>
          </div>
        </div>
        
        <button
          onClick={startGame}
          className="bg-green-600 hover:bg-green-700 text-white text-2xl font-bold py-4 px-12 rounded-lg transition-all transform hover:scale-105 shadow-2xl"
        >
          TRY AGAIN
        </button>
      </div>
    </div>
  );
}
