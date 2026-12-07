/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_set3DConeSettings(channel,insideAngle,outsideAngle,vol);
===
argument0 = REAL - A channel handle
argument1 = REAL - The inside cone angle
argument2 = REAL - The outside cone angle
argument3 = REAL - The outside volume
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Arguments1-2 are in degrees, with default being 360.  The outside
      volume is from 0.0 to 1.0.
*/
return external_call(sxms.dll_sxfmod_channel_set3DConeSettings,argument0,argument1,argument2,argument3);
