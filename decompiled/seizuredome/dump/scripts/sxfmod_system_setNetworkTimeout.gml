/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setNetworkTimeout(milliseconds);
===
argument0 = REAL - Length of timeout in milliseconds
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This is used to set the internal timeout length used by Fmod when
      dealing with network streems.
*/
return external_call(sxms.dll_sxfmod_system_setNetworkTimeout,argument0);
