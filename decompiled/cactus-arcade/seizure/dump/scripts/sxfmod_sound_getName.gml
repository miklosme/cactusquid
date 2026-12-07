/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getName(soundIndex);
===
argument0 = REAL - A sound index.
===
return = STRING - The name of the sound, or "" (blank) if failure
===
//Com:
      This can be used to get the name of a sound.  If a sound doesn't contain
      an internal name, FMOD should (I'm assuming here) return the filename
      instead.
*/
return external_call(sxms.dll_sxfmod_sound_getName,argument0);
