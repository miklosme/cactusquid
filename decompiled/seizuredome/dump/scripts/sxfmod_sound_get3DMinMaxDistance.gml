/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_get3DMinMaxDistance(soundIndex,returnType);
===
argument0 = REAL - A sound index.
argument1 = REAL - The type of information returned
            0    - The minimum distance
            1    - The maximum distance
===
return = REAL - Depends on argument1, or -1 if failure.
===
//Com:
      Used to get the Min/Max distance set to a sound.
*/
return external_call(sxms.dll_sxfmod_sound_get3DMinMaxDistance,argument0,argument1);
