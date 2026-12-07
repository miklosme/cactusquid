/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_set3DAttributes(channel,vectorType,x,y,z);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of vector
            0    - A position
            1    - A velocity
argument2 = REAL - The X value of a vector
argument3 = REAL - The Y value of a vector
argument4 = REAL - The Z value of a vector
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Allows you to set a position or velocity of a 3D channel.
*/
return external_call(sxms.dll_sxfmod_channel_set3DAttributes,argument0,argument1,argument2,argument3,argument4);
