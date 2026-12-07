/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_release(soundIndex);
===
argument0 = REAL - A sound index.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this to free or release a sound from FMOD.  Once a sound is released
      it cannot be played or used.
*/
return external_call(sxms.dll_sxfmod_sound_release,argument0);
