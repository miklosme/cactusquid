/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setSpeakerMix(channel,frontLeft,frontRight,center,low,backLeft,backRight,sideLeft,sideRight);
===
argument0 = REAL - A channel handle
argument1 = REAL - Front left speaker level
argument2 = REAL - Front right speaker level
argument3 = REAL - Center speaker level
argument4 = REAL - Low Frequency speaker level
argument5 = REAL - Back left speaker level
argument6 = REAL - Back right speaker level
argument7 = REAL - Side left speaker level
argument8 = REAL - Side right speaker level
===
return = REAL - Whether successful (1) or failed (0).
===
//Com:
      (BETA NOTE):  I honestly have no idea what this function does at the
      moment (it's undocumented by FMOD).  This should be resolved in the near
      future.
      
      If this is the final release of SXMS and your seeing this note, tell
      me right away so I can fix it.
*/
return external_call(sxms.dll_sxfmod_channel_setSpeakerMix,argument0,argument1,argument2,argument3,argument4,argument5,argument6,argument7,argument8);
