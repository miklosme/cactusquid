/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setSpeakerMode(sxms.FMOD_SPEAKERMODE_);
===
argument0 = REAL - The type of speaker mode:  FMOD_SPEAKERMODE_
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This allows you to change the current speaker mode FMOD uses.
*/
return external_call(sxms.dll_sxfmod_system_setSpeakerMode,argument0);
