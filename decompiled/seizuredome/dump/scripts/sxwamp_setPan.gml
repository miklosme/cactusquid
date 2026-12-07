/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_setPan(pan);
===
argument0 = REAL - The pan setting for the current audio. (-127 to 127)
===
return = NULL
===
//Com:
      Allows you to set the panning.  -127 is full left while 127 is full right
*/
return external_call(sxms.dll_sxwamp_setPan,argument0);
