/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_setVariations(soundIndex,freq,vol,pan);
===
argument0 = REAL - A sound index.
argument1 = REAL - The frequency variation.
argument2 = REAL - The volume variation.
argument3 = REAL - The panning variation.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      (BETA NOTE):  I honestly have no idea what this function does at the
      moment (it's undocumented by FMOD).  This should be resolved in the near
      future.
      
      If this is the final release of SXMS and your seeing this note, tell
      me right away so I can fix it.
*/
return external_call(sxms.dll_sxfmod_sound_setVariations,argument0,argument1,argument2,argument3);
