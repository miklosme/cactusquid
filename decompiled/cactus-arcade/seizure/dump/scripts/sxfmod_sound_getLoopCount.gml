/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getLoopCount(soundIndex);
===
argument0 = REAL - A sound index.
===
return = REAL - The sound's loop count, or -2 if failure.
===
//Com:
      This returns the current loop count set to the sound.  Remember that
      -1 means indefinate (don't mistake a -1 as an error)
*/
return external_call(sxms.dll_sxfmod_sound_getLoopCount,argument0);
