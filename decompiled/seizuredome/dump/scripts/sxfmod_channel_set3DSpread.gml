/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_set3DSpread(channel,degrees);
===
argument0 = REAL - A channel handle
argument1 = REAL - The amount in degrees (0.0 to 360.0)
===
return = REAL - Successful (1) or Failed (0)
===
//Com:
      Set the spread of a sound, 0 means all channels are located at the same
      position while 360 means the opposite position...more indepth comments
      on this function in the Fmod Ex Manual 
*/
return external_call(sxms.dll_sxfmod_channel_set3DSpread,argument0,argument1);
