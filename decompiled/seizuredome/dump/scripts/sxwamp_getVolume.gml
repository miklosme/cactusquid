/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_getVolume();
===
No Arguments
===
return = The current volume setting (0 - 255)
===
//Com:
      Returns the current volume setting.  0 is mute while 255 is full
*/
return external_call(sxms.dll_sxwamp_getVolume);
