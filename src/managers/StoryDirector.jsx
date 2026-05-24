import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { playSiren } from './audioManager';

export function StoryDirector() {
  const { missionState, setMissionState, countdownTimer, setCountdownTimer, setEventMessage } = useGameStore();
  const { camera, clock } = useThree();
  const timer = useRef(0);
  const eventStep = useRef(0);
  const introTimer = useRef(0);
  useFrame((_, delta) => {
    // Base Entry Sequence
    if (missionState === 'BASE_ENTRY_COUNTDOWN') {
      if (timer.current === 0) {
        // Just entered
        setEventMessage('Связь с командованием потеряна.');
        setCountdownTimer(15);
      }
      
      timer.current += delta;
      
      if (timer.current > 3 && eventStep.current === 0) {
        eventStep.current = 1;
        setEventMessage('Запущен карантинный протокол.');
        playSiren();
      }
      if (timer.current > 6 && eventStep.current === 1) {
        eventStep.current = 2;
        setEventMessage('До начала зачистки осталось 15 секунд.');
      }
      
      if (timer.current > 6) {
        // Count down the remaining 15 seconds (timer goes from 6 to 21)
        const remaining = Math.max(0, 15 - Math.floor(timer.current - 6));
        if (countdownTimer !== remaining) {
          setCountdownTimer(remaining);
        }
        
        if (remaining === 0) {
          // Time is up! Start defense!
          setMissionState('WAVE_DEFENSE', 'Survive the Infection');
          setEventMessage('ВНИМАНИЕ: БИОЛОГИЧЕСКАЯ УГРОЗА');
          timer.current = 0;
          eventStep.current = 0;
        }
      }
    }
  });

  return null;
}
