/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_get3DSettings(returnType);
===
argument0 = REAL - The type of returned information
            0    - The doppler scale
            1    - The distance factor
            2    - The rolloff scale
===
return = REAL - Depends on the argument, or -255 if failure.
===
//Com:
      Returns the current 3D settings according to the argument.
*/
return external_call(sxms.dll_sxfmod_system_get3DSettings,argument0);
