/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_set3DNumListeners(number);
===
argument0 = REAL - The number of listeners in the 3D space.  Defualt is 1.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This can be used to set multiple listeners (Example, in a spilt view
      type game where there may be multiple players).
*/
return external_call(sxms.dll_sxfmod_system_set3DNumListeners,argument0);
