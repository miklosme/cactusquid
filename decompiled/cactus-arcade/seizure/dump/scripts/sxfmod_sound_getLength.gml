/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getLength(soundIndex,sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - A sound index.
argument1 = REAL - The time unit for the return:  FMOD_TIMEUNIT_
===
return = REAL - The length of the sound, or -1 if failure
===
//Com:
      This will return the length of the sound in whatever timeunit you
      specified.
*/
return external_call(sxms.dll_sxfmod_sound_getLength,argument0,argument1);
