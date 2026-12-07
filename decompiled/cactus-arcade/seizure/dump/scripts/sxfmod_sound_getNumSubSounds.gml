/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getNumSubSounds(soundIndex);
===
argument0 = REAL - A sound index.
===
return = REAL - Returns the number of sub sounds, or -1 if failure
===
//Com:
      This returns the number of sub sounds (if any) in the specified sound
      index.
*/
return external_call(sxms.dll_sxfmod_sound_getNumSubSounds,argument0);
