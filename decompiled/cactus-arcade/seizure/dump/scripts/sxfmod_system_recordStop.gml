/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_recordStop();
===
No Arguments
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      When your done recording, call this function.  All recording will be
      halted.
*/
return external_call(sxms.dll_sxfmod_system_recordStop);
