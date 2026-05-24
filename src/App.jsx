import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useGameStore } from './store/useGameStore'
import { Player } from './components/game/Player'
import { AllyBot } from './components/game/AllyBot'
import { WaveSystem } from './components/game/WaveSystem'
import { Chest } from './components/game/Chest'
import { Map } from './components/map/Map'
import { HUD } from './components/hud/HUD'
import { MainMenu } from './components/screens/MainMenu'
import { GameOver } from './components/screens/GameOver'
import './index.css'

function Scene({ playerRef }) {
  const gameMode = useGameStore((s) => s.gameMode)

  return (
    <>
      <ambientLight intensity={2.5} />
      <directionalLight position={[10, 30, 10]} intensity={2.0} />
      <directionalLight position={[-10, 20, -10]} intensity={1.0} color="#aaccff" />
      <pointLight position={[0, 10, 0]} color="#ffffff" intensity={3} distance={80} />
      <fog attach="fog" args={['#0a0f1a', 60, 120]} />

      <Map />
      {/* Chests scattered around the map */}
      <Chest position={[-9,  0.4, 14]}  ammoAmount={40} medkits={1} />
      <Chest position={[ 4,  0.4, 15]}  ammoAmount={30} medkits={2} />
      <Chest position={[-5,  0.4, -10]} ammoAmount={50} medkits={1} />
      <Chest position={[12,  0.4, -18]} ammoAmount={35} medkits={1} />
      <Chest position={[-14, 0.4, -20]} ammoAmount={45} medkits={2} />
      <Player playerRef={playerRef} />

      {gameMode === 'squad' && (
        <>
          <AllyBot startPos={[-3, 2, 10]} playerRef={playerRef} />
          <AllyBot startPos={[3, 2, 10]} playerRef={playerRef} />
        </>
      )}

      <WaveSystem playerRef={playerRef} />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.4} luminanceThreshold={0.7} luminanceSmoothing={0.4} mipmapBlur={false} />
      </EffectComposer>
    </>
  )
}

export default function App() {
  const gameState = useGameStore((s) => s.gameState)
  const playerRef = useRef(null)

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000', position: 'relative' }}>
      <Canvas
        style={{ position: 'absolute', inset: 0 }}
        camera={{ fov: 75, near: 0.05, far: 250, position: [0, 2, 12] }}
      >
        <Physics gravity={[0, -20, 0]}>
          <Scene playerRef={playerRef} />
        </Physics>
      </Canvas>

      <div style={{ position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none' }}>
        {gameState === 'menu'      && <MainMenu />}
        {gameState === 'playing'   && <HUD playerRef={playerRef} />}
        {gameState === 'game_over' && <GameOver />}
      </div>
    </div>
  )
}
