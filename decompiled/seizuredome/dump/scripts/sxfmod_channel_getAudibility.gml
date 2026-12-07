/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getAudibility(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The channel's audibility, or -1 if failure.
===
//Com:
      This returns the combined volume of the channel after 3D sound, volume,
      master volume an dgeometry occlusion calculations have been performed
      on it.
*/
return external_call(sxms.dll_sxfmod_channel_getAudibility,argument0);
