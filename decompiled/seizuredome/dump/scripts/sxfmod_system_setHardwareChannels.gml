/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setHardwareChannels(min2D,max2D,min3D,max3D);
===
argument0 = REAL - The minimum 2D hardware channels
argument1 = REAL - The maximum 2D hardware channels
argument2 = REAL - The minimum 3D hardware channels
argument3 = REAL - The maximum 3D hardware channels
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      The minimumm values are the number of hardware channels a computer
      must support in order to use hardware.  If a computer doesn't have the
      minimum amount, FMOD will automatically go 100% software so users will
      still hear the sound but without any hardware acceleration.
      
      The maximum is used to set an FMOD limit.  Normally, FMOD will try to
      use all available hardware channels.  However, you can force FMOD
      to stay below a certian limit.
      
      If this isn't called, sxfmod_system_init() takes care of it for you.
      This can only be used before sxfmod_system_init() is called.
*/
return external_call(sxms.dll_sxfmod_system_setHardwareChannels,argument0,argument1,argument2,argument3);
