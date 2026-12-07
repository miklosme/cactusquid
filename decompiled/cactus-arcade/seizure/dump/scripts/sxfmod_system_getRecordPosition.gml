/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getRecordPosition();
===
No Arguments
===
return = REAL - The position of the "recording cursor", or -1 if failure.
===
//Com:
      You can use this to get the position of the "recording cursor".  You
      should be recording before using this function.
*/
return external_call(sxms.dll_sxfmod_system_getRecordPosition);
