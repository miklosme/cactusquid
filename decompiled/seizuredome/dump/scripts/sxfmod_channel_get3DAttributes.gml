/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_get3DAttributes(channel,returnType);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of vector
            0    - A position
            1    - A velocity
===
return = STRING - A "X|Y|Z" vector, or "" (blank) if failure.
===
//Com:
      This returns a STRING value with an X, Y, and Z componet of a vector.
      Each value is seperated by a | symbol.
      
      Ex:  "1.6|5.7|10.7"
      
      You'll need to seperate the values and make them real for comparison.
*/
return external_call(sxms.dll_sxfmod_channel_get3DAttributes,argument0,argument1);
