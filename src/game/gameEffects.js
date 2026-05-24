// Shared frame-level effects — updated each frame, read by Player/HUD
// No React state = zero re-renders

export const effects = {
  shake:       0,      // camera shake intensity, decays each frame
  hitFlash:    0,      // red overlay opacity, decays each frame
  muzzleFlash: false,  // true for 1 frame after shooting
  reloading:   false,  // true while reload animation plays
  reloadEnd:   0,      // timestamp when reload finishes
}
