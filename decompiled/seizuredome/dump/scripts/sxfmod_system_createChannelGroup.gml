/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_createChannelGroup(groupIndex);
===
argument0 = REAL - Index value for the channel group (0 to 255).
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this function to create a channel group.  After creation, you can
      assign channels to this group.  Any channel assigned to a channel
      group are effected by anything the channel group is.
      
      (example, attaching a DSP to the group effects all channels associated
      to the group). 
*/
return external_call(sxms.dll_sxfmod_system_createChannelGroup,argument0);
