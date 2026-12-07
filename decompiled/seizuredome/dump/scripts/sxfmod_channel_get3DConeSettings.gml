/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_get3DConeSettings(channel,returnType);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of returned information
            0    - Inside cone angle
            1    - Outside cone angle
            2    - Outside volume
===
return = REAL - Depends on argument1, or -1 if failure.
===
//Com:
      Returns the inside/outside cone angle for the selected channel, along
      with it's outside volume.
*/
return external_call(sxms.dll_sxfmod_channel_get3DConeSettings,argument0,argument1);
