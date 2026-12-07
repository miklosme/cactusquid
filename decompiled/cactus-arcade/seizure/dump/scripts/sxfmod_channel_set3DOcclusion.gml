/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_set3DOcclusion(channel,direct,reverb);
===
argument0 = REAL - A channel handle
argument1 = REAL - The direct occlusion
argument2 = REAL - The reverb occlusion
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Both valaes are from 0.0 to 1.0.
      
      Sets the EAX or software based occlusion factors for a channel.
*/
return external_call(sxms.dll_sxfmod_channel_set3DOcclusion,argument0,argument1,argument2);
