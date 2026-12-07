/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_overrideFrequency(group,freq);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The frequency setting.
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Sets the frequency setting on all channels in the group.
      This will modify the individual channel frequency settings.  If you want
      a more "master frequency" control, use sxfmod_channelGroup_setPitch()
      
      You may use negative frequencies to have audio play backwards.
*/
return external_call(sxms.dll_sxfmod_channelGroup_overrideFrequency,argument0,argument1);
