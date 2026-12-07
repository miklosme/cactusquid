/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getVariations(soundIndex,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The type of returned information
            0    - The frequency variation
            1    - The volume variation
            2    - The panning variation
===
return = REAL - Depends on argument1, or -2 if failure
===
//Com:
      (BETA NOTE):  I honestly have no idea what this function does at the
      moment (it's undocumented by FMOD).  This should be resolved in the near
      future.
      
      If this is the final release of SXMS and your seeing this note, tell
      me right away so I can fix it.
*/
return external_call(sxms.dll_sxfmod_sound_getVariations,argument0,argument1);
