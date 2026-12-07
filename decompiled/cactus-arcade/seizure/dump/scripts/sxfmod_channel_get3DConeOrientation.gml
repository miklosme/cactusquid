/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_get3DConeOrientation(channel);
===
argument0 = REAL - A channel handle
===
return = STRING - A "X|Y|Z" vector, or "" (blank) if failure.
===
//Com:
      The returned vector is a STRING.  You will have to manually seperate the
      values.
      
      Example return:  "1.6|5.7|10.7"
*/
return external_call(sxms.dll_sxfmod_channel_get3DConeOrientation,argument0);
