/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_get3DNumListeners();
===
No Arguments
===
return = REAL - The number of current 3D listeners, or -1 if failure
===
//Com:
      This returns the current number of 3D listeners.
*/
return external_call(sxms.dll_sxfmod_system_get3DNumListeners);
