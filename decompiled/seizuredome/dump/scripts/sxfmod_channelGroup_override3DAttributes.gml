/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_override3DAttributes(group,vectorType,x,y,z);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The type of vector
            0    - A position
            1    - A velocity
argument2 = REAL - The X value of a vector
argument3 = REAL - The Y value of a vector
argument4 = REAL - The Z value of a vector 
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Sets the 3D Attributes on all channels in the group. 
*/
return external_call(sxms.dll_sxfmod_channelGroup_override3DAttributes,argument0,argument1,argument2,argument3,argument4);
