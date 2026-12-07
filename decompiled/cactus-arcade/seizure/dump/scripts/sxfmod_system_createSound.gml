/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_createSound(filename,sxms.FMOD_,extendedInfo,soundIndex);
===
argument0 = STRING - The filepath and name of a file to load.
argument1 = REAL   - Any extended flags for the loaded file:  FMOD_
argument2 = REAL   - Use FMOD_CREATESOUNDEXINFO (1) or not (0)
argument3 = REAL   - The index for the loaded sound (0-255)
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This is for loading a sound into FMOD.  Every type of sound you want
      to load in (be it stream, CD, sound effects or module) uses this
      function.  Make sure to assign your loaded sound with an index so
      you can later play, stop and free the audio.
      
      For argument1, mutiple flags can be set.  Seperate using the | symbol.
      Also, for larger files, it is highly recommend that you use streaming.
      (streaming also supports sequenced files like mod or midi).
      
      Argument2 allows you to send extended information when creating a sound.
      To do this, you must fill in the FMOD_CREATESOUNDEXINFO array conatined
      in the sxms object.  There are 18 members in total, which I will outline
      below.
      
      sxms.FMOD_CREATESOUNDEXINFO[0] Size Of Structure, FILLED IN BY SXMS
      sxms.FMOD_CREATESOUNDEXINFO[1] REAL - Length
      sxms.FMOD_CREATESOUNDEXINFO[2] REAL - File Offset
      sxms.FMOD_CREATESOUNDEXINFO[3] REAL - NumChannels
      sxms.FMOD_CREATESOUNDEXINFO[4] REAL - Default Frequency
      sxms.FMOD_CREATESOUNDEXINFO[5] FMOD_SOUND_FORMAT - Format
      sxms.FMOD_CREATESOUNDEXINFO[6] REAL - Decode Buffersize
      sxms.FMOD_CREATESOUNDEXINFO[7] REAL - Initial Subsound
      sxms.FMOD_CREATESOUNDEXINFO[8] REAL - NumSubSounds
      sxms.FMOD_CREATESOUNDEXINFO[9] STRING - Inclusion List
      sxms.FMOD_CREATESOUNDEXINFO[10] REAL - Inclusion List Number
      sxms.FMOD_CREATESOUNDEXINFO[11] FMOD_SOUND_PCMREADCALLBACK - PCM Read Callback
      sxms.FMOD_CREATESOUNDEXINFO[12] FMOD_SOUND_PCMSETPOSTCALLBACK - PCM Post Callback
      sxms.FMOD_CREATESOUNDEXINFO[13] FMOD_SOUND_NONBLOCKINGCALLBACK - NonBlocking Callback
      sxms.FMOD_CREATESOUNDEXINFO[14] STRING - DSL / SF2 filename
      sxms.FMOD_CREATESOUNDEXINFO[15] STRING - Encryption Key
      sxms.FMOD_CREATESOUNDEXINFO[16] REAL - MaxPolyPhony
      sxms.FMOD_CREATESOUNDEXINFO[17] VOID - UserData (Not Supported)
      
      Check the Fmod Documentation under FMOD_CREATESOUNDEXINFO for more
      indepth information on these parameters.
      
      For sxms.FMOD_CREATESOUNDEXINFO[9], you will need to send the list
      as a string in the form of "2|4|5|7".  Basically, the subsounds you
      want, each seperated by a pipe symbol.
      
      If you want to ignore a member, just enter a 0 (or "" if string) for
      the specified member.
*/
if (argument2) {
   external_call(sxms.dll_sxfmod_CREATESOUNDEXINFO1,sxms.FMOD_CREATESOUNDEXINFO[14],sxms.FMOD_CREATESOUNDEXINFO[15],sxms.FMOD_CREATESOUNDEXINFO[9]+"|");
   external_call(sxms.dll_sxfmod_CREATESOUNDEXINFO2,sxms.FMOD_CREATESOUNDEXINFO[3],sxms.FMOD_CREATESOUNDEXINFO[4],sxms.FMOD_CREATESOUNDEXINFO[5],sxms.FMOD_CREATESOUNDEXINFO[6],sxms.FMOD_CREATESOUNDEXINFO[7],sxms.FMOD_CREATESOUNDEXINFO[8],sxms.FMOD_CREATESOUNDEXINFO[10],sxms.FMOD_CREATESOUNDEXINFO[11],sxms.FMOD_CREATESOUNDEXINFO[12],sxms.FMOD_CREATESOUNDEXINFO[13],sxms.FMOD_CREATESOUNDEXINFO[16]);
   external_call(sxms.dll_sxfmod_CREATESOUNDEXINFO3,sxms.FMOD_CREATESOUNDEXINFO[1],sxms.FMOD_CREATESOUNDEXINFO[2]);
};
return external_call(sxms.dll_sxfmod_system_createSound,argument0,argument1,argument2,argument3);
