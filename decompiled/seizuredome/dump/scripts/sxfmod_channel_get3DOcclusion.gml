/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_get3DOcclusion(channel,returnType);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of information returned.
            0    - Direct Occlusion
            1    - Reverb Occlusion
===
return = REAL - Depends on argument1, or -1 if failure.
===
//Com:
      Returns the occlusion values for the current channel.
*/
return external_call(sxms.dll_sxfmod_channel_get3DOcclusion,argument0,argument1);
