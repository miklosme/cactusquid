/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setSoftwareChannels(numberOfChannels);
===
argument0 = REAL - The number of software channels to set
===
return = REAL - 1 Successful, or 0 if failure.
===
//Com:
      Use this function to set the number of "software" channels to use.  If
      your not using software mixing, set this to 0.
      (by default, this is set to 32)
*/
return external_call(sxms.dll_sxfmod_system_setSoftwareChannels,argument0);
