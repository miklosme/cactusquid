/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getNetworkProxy();
===
No Arguments
===
return = STRING - The current proxy, or "" (blank) if failure.
===
//Com:
      This returns the current proxy used by FMOD.
      
      The return is a string with the following format:
      
      user:password@host:port
      (example) bob:sekrit123@www.fmod.org:8888
      
      If there is no authentication support, then it will just return
      the host:port
*/
return external_call(sxms.dll_sxfmod_system_getNetworkProxy);
