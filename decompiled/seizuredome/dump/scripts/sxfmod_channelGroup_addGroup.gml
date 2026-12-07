/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_addGroup(parentGroup,group);
===
argument0 = REAL - A channel group handle
argument1 = REAL - A channel group handle to add
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Allows you to put one channel group as a child of another.
      argument0 is the parent, argument1 is the child to be added.
      
      All settings placed on the parent group will effect the child group,
      but effects placed on the child will not effect the parent.
*/
return external_call(sxms.dll_sxfmod_channelGroup_addGroup,argument0,argument1);
