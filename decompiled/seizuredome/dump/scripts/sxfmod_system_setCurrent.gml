/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setCurrent(fmodSystem);
===
argument0 = REAL - The FMOD system to use (0-2)
===
return = REAL - Wether successful (1) or failed (0)
===
//Com:
      Use this to switch which FMOD system all functions will
      deal with.  This includes the creating and releasing functions.
      So if you wanted to create a second FMOD system, use this to switch
      to another system then use the sxfmod_system_create function.
      
      Remember, all systems are independant of each other.  So things going
      on in one system do not effect another.
*/
return external_call(sxms.dll_sxfmod_system_setCurrent,argument0);
