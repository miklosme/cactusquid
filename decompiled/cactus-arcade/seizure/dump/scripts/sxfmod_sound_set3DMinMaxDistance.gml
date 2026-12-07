/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_set3DMinMaxDistance(soundIndex,min,max);
===
argument0 = REAL - A sound index.
argument1 = REAL - The min distance.
argument2 = REAL - The max distance.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Used to set the 3D min/max distance for the sound.
*/
return external_call(sxms.dll_sxfmod_sound_set3DMinMaxDistance,argument0,argument1,argument2);
