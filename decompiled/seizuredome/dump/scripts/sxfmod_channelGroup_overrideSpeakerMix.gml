/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_overrideSpeakerMix(group,frontLeft,frontRight,center,LFE,backLeft,backRight,sideLeft,sideRight);
===
argument0 = REAL - A channel group handle
argument1 = REAL - Front Left speaker level
argument2 = REAL - Front Right
argument3 = REAL - Center
argument4 = REAL - LFE
argument5 = REAL - Back Left
argument6 = REAL - Back Right
argument7 = REAL - Side Left
argument8 = REAL - Side Right
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Sets the SpeakerMix on all channels in the group.
      
      The value range for each argument is from 0.0 (silent) to 1.0 (full)
*/
return external_call(sxms.dll_sxfmod_channelGroup_overrideSpeakerMix,argument0,argument1,argument2,argument3,argument4,argument5,argument6,argument7,argument8);
