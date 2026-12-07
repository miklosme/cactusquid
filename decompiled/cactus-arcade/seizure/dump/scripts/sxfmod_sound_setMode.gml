/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_setMode(soundIndex,sxms.FMOD_);
===
argument0 = REAL - A sound index.
argument1 = REAL - The fmod mode to set:  FMOD_
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      You can set various modes to a sound using this function.  Also, you
      can set multiple modes at once by seperating them using the | symbol.
*/
return external_call(sxms.dll_sxfmod_sound_setMode,argument0,argument1);
