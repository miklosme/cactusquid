/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_get3DMinMaxDistance(channel,returnType);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of returned information
            0    - The minimum value
            1    - The maximum value
===
return = REAL - Depends on argument1, or -1 if failure.
===
//Com:
      Returns a minimum and maximum audible distance of a channel.
*/
return external_call(sxms.dll_sxfmod_channel_get3DMinMaxDistance,argument0,argument1);
