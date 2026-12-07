/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setNetworkProxy(proxy);
===
argument0 = STRING - The proxy server to use.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This is used to set the proxy server for all subsequent internal
      connections.
      
      The argument is a string and should use the following format:
      
      user:password@host:port
      (example) bob:sekrit123@www.fmod.org:8888
      
      If you don't need authentication, you can just use the host:port
      format.  (www.fmod.org:8888)
*/
return external_call(sxms.dll_sxfmod_system_setNetworkProxy,argument0);
