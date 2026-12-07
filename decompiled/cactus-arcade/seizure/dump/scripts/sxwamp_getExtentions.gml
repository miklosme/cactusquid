/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_getExtentions();
===
No Arguments
===
return = STRING - Returns the plugin's acceptable extentions
===
//Com:
      (Experimental):  This function is still in testing and might not
      work for some plugins (if any).
      
      It returns the current input plugin's allowable file extentions.
      (or, the file formats the input plugin can play).
*/
return external_call(sxms.dll_sxwamp_getExtentions);
