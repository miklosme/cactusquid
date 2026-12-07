/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getSoftwareChannels();
===
No Arguments
===
return = REAL - The number of software channels, or -1 if failure.
===
//Com:
      This is used to get the total number of software channels.
*/
return external_call(sxms.dll_sxfmod_system_getSoftwareChannels);
