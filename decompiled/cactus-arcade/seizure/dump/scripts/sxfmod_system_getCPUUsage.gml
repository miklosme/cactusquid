/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getCPUUsage(returnType);
===
argument0 = REAL - The type of returned information
            0    - CPU usage for DSP's
            1    - CPU usage for streaming
            2    - CPU usage for updating
            3    - Total CPU usage
===
return = REAL - Depends on the argument, or -1 if failure.
===
//Com:
      Use this to get the amount of CPU is being taken to run FMOD.  Note, this
      does NOT include Game Maker's process, that would be added onto what
      FMOD is taking.
      
      The argument allows you to check specific area's for CPU usage or you
      can get the total amount for the entire FMOD process.
      
      The return value is from 0.0 to 100.0  (0% to 100%)
*/
return external_call(sxms.dll_sxfmod_system_getCPUUsage,argument0);
