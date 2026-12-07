/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getOutputByPlugin();
===
No Arguments
===
return = REAL - The index of the current output plugin.
===
//Com:
      This returns the current FMOD output plugin index.
*/
return external_call(sxms.dll_sxfmod_system_getOutputByPlugin);
