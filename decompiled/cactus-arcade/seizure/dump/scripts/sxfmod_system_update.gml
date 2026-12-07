/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_update();
===
No Arguments
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      When making changes, you should call this function to update FMOD.
      If using non-realtime, it is required that you run this script once
      a step or whenever you want to update FMOD.
*/
return external_call(sxms.dll_sxfmod_system_update);
