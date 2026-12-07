/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_set3DConeOrientation(channel,x,y,z);
===
argument0 = REAL - A channel handle
argument1 = REAL - X of an orientation vector
argument2 = REAL - Y of an orientation vector
argument3 = REAL - Z of an orientation vector
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Sets the cone's orientation to the specified vector.
*/
return external_call(sxms.dll_sxfmod_channel_set3DConeOrientation,argument0,argument1,argument2,argument3);
