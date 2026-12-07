/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
Arguments taken care of by sxms_create()
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This is used internally by the sxms object when it's created.
      So you shouldn't call this function directly.

      Note that this will fill a variable called "status" in the sxms object.
      Check that variable for the return value.
*/

/*Initialize Constants*/
FMOD_OUTPUTTYPE_AUTODETECT              = 0;
FMOD_OUTPUTTYPE_UNKNOWN                 = 1;
FMOD_OUTPUTTYPE_NOSOUND                 = 2;
FMOD_OUTPUTTYPE_WAVWRITER               = 3;
FMOD_OUTPUTTYPE_NOSOUND_NRT             = 4;
FMOD_OUTPUTTYPE_WAVWRITER_NRT           = 5;
FMOD_OUTPUTTYPE_DSOUND                  = 6;
FMOD_OUTPUTTYPE_WINMM                   = 7;
FMOD_OUTPUTTYPE_ASIO                    = 8;

FMOD_CAPS_NONE                          = $0;
FMOD_CAPS_HARDWARE                      = $1;
FMOD_CAPS_HARDWARE_EMULATED             = $2;
FMOD_CAPS_OUTPUT_MULTICHANNEL           = $4;
FMOD_CAPS_OUTPUT_PCM8                   = $8;
FMOD_CAPS_OUTPUT_PCM16                  = $10;
FMOD_CAPS_OUTPUT_PCM24                  = $20;
FMOD_CAPS_OUTPUT_PCM32                  = $40;
FMOD_CAPS_OUTPUT_PCMFLOAT               = $80;
FMOD_CAPS_REVERB_EAX2                   = $100;
FMOD_CAPS_REVERB_EAX3                   = $200;
FMOD_CAPS_REVERB_EAX4                   = $400;
FMOD_CAPS_REVERB_I3DL2                  = $800;
FMOD_CAPS_REVERB_LIMITED                = $1000;

FMOD_SPEAKERMODE_RAW                    = 0;
FMOD_SPEAKERMODE_MONO                   = 1;
FMOD_SPEAKERMODE_STEREO                 = 2;
FMOD_SPEAKERMODE_QUAD                   = 3;
FMOD_SPEAKERMODE_SURROUND               = 4;
FMOD_SPEAKERMODE_5POINT1                = 5;
FMOD_SPEAKERMODE_7POINT1                = 6;
FMOD_SPEAKERMODE_PROLOGIC               = 7;

FMOD_SPEAKER_FRONT_LEFT                 = 0;
FMOD_SPEAKER_FRONT_RIGHT                = 1;
FMOD_SPEAKER_FRONT_CENTER               = 2;
FMOD_SPEAKER_LOW_FREQUENCY              = 3;
FMOD_SPEAKER_BACK_LEFT                  = 4;
FMOD_SPEAKER_BACK_RIGHT                 = 5;
FMOD_SPEAKER_SIDE_LEFT                  = 6;
FMOD_SPEAKER_SIDE_RIGHT                 = 7;
FMOD_SPEAKER_MAX                        = 8;
FMOD_SPEAKER_MONO                       = FMOD_SPEAKER_FRONT_LEFT;
FMOD_SPEAKER_BACK_CENTER                = FMOD_SPEAKER_LOW_FREQUENCY;

FMOD_PLUGINTYPE_OUTPUT                  = 0;
FMOD_PLUGINTYPE_CODEC                   = 1;
FMOD_PLUGINTYPE_DSP                     = 2;

FMOD_INIT_NORMAL                        = $0;
FMOD_INIT_STREAM_FROM_UPDATE            = $1;
FMOD_INIT_3D_RIGHTHANDED                = $2;
FMOD_INIT_DISABLESOFTWARE               = $4;
FMOD_INIT_OCCLUSION_LOWPASS             = $8;
FMOD_INIT_DSOUND_HRTFNONE               = $200;
FMOD_INIT_DSOUND_HRTFLIGHT              = $400;
FMOD_INIT_DSOUND_HRTFFULL               = $800;

FMOD_SOUND_TYPE_UNKNOWN                 = 0;
FMOD_SOUND_TYPE_AAC                     = 1;
FMOD_SOUND_TYPE_AIFF                    = 2;
FMOD_SOUND_TYPE_ASF                     = 3;
/*FMOD_SOUND_TYPE_AT3                   = 4;*/
FMOD_SOUND_TYPE_CDDA                    = 5;
FMOD_SOUND_TYPE_DLS                     = 6;
FMOD_SOUND_TYPE_FLAC                    = 7;
FMOD_SOUND_TYPE_FSB                     = 8;
/*FMOD_SOUND_TYPE_GCADPCM               = 9;*/
FMOD_SOUND_TYPE_IT                      = 10;
FMOD_SOUND_TYPE_MIDI                    = 11;
FMOD_SOUND_TYPE_MOD                     = 12;
FMOD_SOUND_TYPE_MPEG                    = 13;
FMOD_SOUND_TYPE_OGGVORBIS               = 14;
FMOD_SOUND_TYPE_PLAYLIST                = 15;
FMOD_SOUND_TYPE_RAW                     = 16;
FMOD_SOUND_TYPE_S3M                     = 17;
FMOD_SOUND_TYPE_SF2                     = 18;
FMOD_SOUND_TYPE_USER                    = 19;
FMOD_SOUND_TYPE_WAV                     = 20;
FMOD_SOUND_TYPE_XM                      = 21;
/*FMOD_SOUND_TYPE_XMA                   = 22;*/
FMOD_SOUND_TYPE_VAG                     = 23;

FMOD_SOUND_FORMAT_NONE                  = 0;
FMOD_SOUND_FORMAT_PCM8                  = 1;
FMOD_SOUND_FORMAT_PCM16                 = 2;
FMOD_SOUND_FORMAT_PCM24                 = 3;
FMOD_SOUND_FORMAT_PCM32                 = 4;
FMOD_SOUND_FORMAT_PCMFLOAT              = 5;
FMOD_SOUND_FORMAT_VAG                   = 8;
FMOD_SOUND_FORMAT_MPEG                  = 10;

FMOD_DEFAULT                            = $0;
FMOD_LOOP_OFF                           = $1;
FMOD_LOOP_NORMAL                        = $2;
FMOD_LOOP_BIDI                          = $4;
FMOD_2D                                 = $8;
FMOD_3D                                 = $10;
FMOD_HARDWARE                           = $20;
FMOD_SOFTWARE                           = $40;
FMOD_CREATESTREAM                       = $80;
FMOD_CREATESAMPLE                       = $100;
FMOD_CREATECOMPRESSEDSAMPLE             = $200;
FMOD_OPENUSER                           = $400;
FMOD_OPENMEMORY                         = $800;
FMOD_OPENMEMORY_POINT                   = $10000000;
FMOD_OPENRAW                            = $1000;
FMOD_OPENONLY                           = $2000;
FMOD_ACCURATETIME                       = $4000;
FMOD_MPEGSEARCH                         = $8000;
FMOD_NONBLOCKING                        = $10000;
FMOD_UNIQUE                             = $20000;
FMOD_3D_HEADRELATIVE                    = $40000;
FMOD_3D_WORLDRELATIVE                   = $80000;
FMOD_3D_LOGROLLOFF                      = $100000;
FMOD_3D_LINEARROLLOFF                   = $200000;
FMOD_3D_CUSTOMROLLOFF                   = $4000000;
FMOD_CDDA_FORCEASPI                     = $400000;
FMOD_CDDA_JITTERCORRECT                 = $800000;
FMOD_UNICODE                            = $1000000;
FMOD_IGNORETAGS                         = $2000000;
FMOD_LOWMEM                             = $8000000;
FMOD_LOADSECONDARYRAM                   = $20000000;
/*FMOD_NORMAL                             = (FMOD_HARDWARE|FMOD_LOOP_OFF|FMOD_2D);*/

SXMS_MUSIC                              = (FMOD_SOFTWARE|FMOD_CREATESTREAM|FMOD_2D);
SXMS_SFX                                = (FMOD_SOFTWARE|FMOD_2D);

FMOD_OPENSTATE_READY                    = 0;
FMOD_OPENSTATE_LOADING                  = 1;
FMOD_OPENSTATE_ERROR                    = 2;
FMOD_OPENSTATE_CONNECTING               = 3;
FMOD_OPENSTATE_BUFFERING                = 4;
FMOD_OPENSTATE_SEEKING                  = 5;

FMOD_DSP_FFT_WINDOW_RECT                = 0;
FMOD_DSP_FFT_WINDOW_TRIANGLE            = 1;
FMOD_DSP_FFT_WINDOW_HAMMING             = 2;
FMOD_DSP_FFT_WINDOW_HANNING             = 3;
FMOD_DSP_FFT_WINDOW_BLACKMAN            = 4;
FMOD_DSP_FFT_WINDOW_BLACKMANHARRIS      = 5;
FMOD_DSP_FFT_WINDOW_MAX                 = 6;

FMOD_DSP_RESAMPLER_NOINTERP             = 0;
FMOD_DSP_RESAMPLER_LINEAR               = 1;
FMOD_DSP_RESAMPLER_CUBIC                = 2;
FMOD_DSP_RESAMPLER_SPLINE               = 3;

FMOD_TAGTYPE_UNKNOWN                    = 0;
FMOD_TAGTYPE_ID3V1                      = 1;
FMOD_TAGTYPE_ID3V2                      = 2;
FMOD_TAGTYPE_VORBISCOMMENT              = 3;
FMOD_TAGTYPE_SHOUTCAST                  = 4;
FMOD_TAGTYPE_ICECAST                    = 5;
FMOD_TAGTYPE_ASF                        = 6;
FMOD_TAGTYPE_MIDI                       = 7;
FMOD_TAGTYPE_PLAYLIST                   = 8;
FMOD_TAGTYPE_FMOD                       = 9;
FMOD_TAGTYPE_USER                       = 10;

FMOD_TAGDATATYPE_BINARY                 = 0;
FMOD_TAGDATATYPE_INT                    = 1;
FMOD_TAGDATATYPE_FLOAT                  = 2;
FMOD_TAGDATATYPE_STRING                 = 3;
FMOD_TAGDATATYPE_STRING_UTF16           = 4;
FMOD_TAGDATATYPE_STRING_UTF16BE         = 5;
FMOD_TAGDATATYPE_STRING_UTF8            = 6;
FMOD_TAGDATATYPE_CDTOC                  = 7;

FMOD_TIMEUNIT_MS                        = $1;
FMOD_TIMEUNIT_PCM                       = $2;
FMOD_TIMEUNIT_PCMBYTES                  = $4;
FMOD_TIMEUNIT_RAWBYTES                  = $8;
FMOD_TIMEUNIT_MODORDER                  = $100;
FMOD_TIMEUNIT_MODROW                    = $200;
FMOD_TIMEUNIT_MODPATTERN                = $400;
FMOD_TIMEUNIT_SENTENCE_MS               = $10000;
FMOD_TIMEUNIT_SENTENCE_PCM              = $20000;
FMOD_TIMEUNIT_SENTENCE_PCMBYTES         = $40000;
FMOD_TIMEUNIT_SENTENCE                  = $80000;
FMOD_TIMEUNIT_SENTENCE_SUBSOUND         = $100000;
FMOD_TIMEUNIT_BUFFERED                  = $10000000;

FMOD_CHANNEL_FREE                       = -1;
FMOD_CHANNEL_REUSE                      = -2;

for (i = 0; i < 18; i += 1) {
    FMOD_CREATESOUNDEXINFO[i] = 0;
};
FMOD_CREATESOUNDEXINFO[9] = "";
FMOD_CREATESOUNDEXINFO[14] = "";
FMOD_CREATESOUNDEXINFO[15] = "";

/*DSP Constants*/
FMOD_DSP_TYPE_UNKNOWN                   = 0;
FMOD_DSP_TYPE_MIXER                     = 1;
FMOD_DSP_TYPE_OSCILLATOR                = 2;
FMOD_DSP_TYPE_LOWPASS                   = 3;
FMOD_DSP_TYPE_ITLOWPASS                 = 4;
FMOD_DSP_TYPE_HIGHPASS                  = 5;
FMOD_DSP_TYPE_ECHO                      = 6;
FMOD_DSP_TYPE_FLANGE                    = 7;
FMOD_DSP_TYPE_DISTORTION                = 8;
FMOD_DSP_TYPE_NORMALIZE                 = 9;
FMOD_DSP_TYPE_PARAMEQ                   = 10;
FMOD_DSP_TYPE_PITCHSHIFT                = 11;
FMOD_DSP_TYPE_CHORUS                    = 12;
FMOD_DSP_TYPE_REVERB                    = 13;
FMOD_DSP_TYPE_VSTPLUGIN                 = 14;
FMOD_DSP_TYPE_WINAMPPLUGIN              = 15;
FMOD_DSP_TYPE_ITECHO                    = 16;
FMOD_DSP_TYPE_COMPRESSOR                = 17;
FMOD_DSP_TYPE_SFXREVERB                 = 18;
FMOD_DSP_TYPE_LOWPASS_SIMPLE            = 19;

FMOD_DSP_OSCILLATOR_TYPE                = 0; /* Waveform type.  0 = sine.  1 = square. 2 = sawup. 3 = sawdown. 4 = triangle. 5 = noise.  */
FMOD_DSP_OSCILLATOR_RATE                = 1; /* Frequency of the sinewave in hz.  1.0 to 22000.0.  Default = 220.0. */

FMOD_DSP_LOWPASS_CUTOFF                 = 0; /* Lowpass cutoff frequency in hz.   1.0 to 22000.0.  Default = 5000.0. */
FMOD_DSP_LOWPASS_RESONANCE              = 1; /* Lowpass resonance Q value. 1.0 to 10.0.  Default = 1.0. */

FMOD_DSP_ITLOWPASS_CUTOFF               = 0; /* Lowpass cutoff frequency in hz.  1.0 to 22000.0.  Default = 5000.0/ */
FMOD_DSP_ITLOWPASS_RESONANCE            = 1; /* Lowpass resonance Q value.  0.0 to 127.0.  Default = 1.0. */

FMOD_DSP_HIGHPASS_CUTOFF                = 0; /* Highpass cutoff frequency in hz.  10.0 to output 22000.0.  Default = 5000.0. */
FMOD_DSP_HIGHPASS_RESONANCE             = 1; /* Highpass resonance Q value.  1.0 to 10.0.  Default = 1.0. */

FMOD_DSP_ECHO_DELAY                     = 0; /* Echo delay in ms.  10  to 5000.  Default = 500. */
FMOD_DSP_ECHO_DECAYRATIO                = 1; /* Echo decay per delay.  0 to 1.  1.0 = No decay, 0.0 = total decay (ie simple 1 line delay).  Default = 0.5. */
FMOD_DSP_ECHO_MAXCHANNELS               = 2; /* Maximum channels supported.  0 to 16.  0 = same as fmod's default output polyphony, 1 = mono, 2 = stereo etc.  See remarks for more.  Default = 0.  It is suggested to leave at 0! */
FMOD_DSP_ECHO_DRYMIX                    = 3; /* Volume of original signal to pass to output.  0.0 to 1.0. Default = 1.0. */
FMOD_DSP_ECHO_WETMIX                    = 4; /* Volume of echo signal to pass to output.  0.0 to 1.0. Default = 1.0. */

FMOD_DSP_FLANGE_DRYMIX                  = 0; /* Volume of original signal to pass to output.  0.0 to 1.0. Default = 0.45. */
FMOD_DSP_FLANGE_WETMIX                  = 1; /* Volume of flange signal to pass to output.  0.0 to 1.0. Default = 0.55. */
FMOD_DSP_FLANGE_DEPTH                   = 2; /* Flange depth.  0.01 to 1.0.  Default = 1.0. */
FMOD_DSP_FLANGE_RATE                    = 3; /* Flange speed in hz.  0.0 to 20.0.  Default = 0.1. */

FMOD_DSP_DISTORTION_LEVEL               = 0; /* Distortion value.  0.0 to 1.0.  Default = 0.5. */

FMOD_DSP_NORMALIZE_FADETIME             = 0; /* Time to ramp the silence to full in ms.  0.0 to 20000.0. Default = 5000.0. */
FMOD_DSP_NORMALIZE_THRESHHOLD           = 1; /* Lower volume range threshold to ignore.  0.0 to 1.0.  Default = 0.1.  Raise higher to stop amplification of very quiet signals. */
FMOD_DSP_NORMALIZE_MAXAMP               = 2; /* Maximum amplification allowed.  1.0 to 100000.0.  Default = 20.0.  1.0 = no amplifaction, higher values allow more boost. */

FMOD_DSP_PARAMEQ_CENTER                 = 0; /* Frequency center.  20.0 to 22000.0.  Default = 8000.0. */
FMOD_DSP_PARAMEQ_BANDWIDTH              = 1; /* Octave range around the center frequency to filter.  0.2 to 5.0.  Default = 1.0. */
FMOD_DSP_PARAMEQ_GAIN                   = 2; /* Frequency Gain.  0.05 to 3.0.  Default = 1.0.  */

FMOD_DSP_PITCHSHIFT_PITCH               = 0; /* Pitch value.  0.5 to 2.0.  Default = 1.0. 0.5 = one octave down, 2.0 = one octave up.  1.0 does not change the pitch. */
FMOD_DSP_PITCHSHIFT_FFTSIZE             = 1; /* FFT window size.  256, 512, 1024, 2048, 4096.  Default = 1024.  Increase this to reduce 'smearing'.  This effect is a warbling sound similar to when an mp3 is encoded at very low bitrates. */
FMOD_DSP_PITCHSHIFT_OVERLAP             = 2; /* Window overlap.  1 to 32.  Default = 4.  Increase this to reduce 'tremolo' effect.  Increasing it by a factor of 2 doubles the CPU usage. */
FMOD_DSP_PITCHSHIFT_MAXCHANNELS         = 3; /* Maximum channels supported.  0 to 16.  0 = same as fmod's default output polyphony, 1 = mono, 2 = stereo etc.  See remarks for more.  Default = 0.  It is suggested to leave at 0! */

FMOD_DSP_CHORUS_DRYMIX                  = 0; /* Volume of original signal to pass to output.  0.0 to 1.0. Default = 0.5. */
FMOD_DSP_CHORUS_WETMIX1                 = 1; /* Volume of 1st chorus tap.  0.0 to 1.0.  Default = 0.5. */
FMOD_DSP_CHORUS_WETMIX2                 = 2; /* Volume of 2nd chorus tap. This tap is 90 degrees out of phase of the first tap.  0.0 to 1.0.  Default = 0.5. */
FMOD_DSP_CHORUS_WETMIX3                 = 3; /* Volume of 3rd chorus tap. This tap is 90 degrees out of phase of the second tap.  0.0 to 1.0.  Default = 0.5. */
FMOD_DSP_CHORUS_DELAY                   = 4; /* Chorus delay in ms.  0.1 to 100.0.  Default = 40.0 ms. */
FMOD_DSP_CHORUS_RATE                    = 5; /* Chorus modulation rate in hz.  0.0 to 20.0.  Default = 0.8 hz. */
FMOD_DSP_CHORUS_DEPTH                   = 6; /* Chorus modulation depth.  0.0 to 1.0.  Default = 0.03. */
FMOD_DSP_CHORUS_FEEDBACK                = 7; /* Chorus feedback.  Controls how much of the wet signal gets fed back into the chorus buffer.  0.0 to 1.0.  Default = 0.0. */

FMOD_DSP_REVERB_ROOMSIZE                = 0; /* Roomsize. 0.0 to 1.0.  Default = 0.5 */
FMOD_DSP_REVERB_DAMP                    = 1; /* Damp.     0.0 to 1.0.  Default = 0.5 */
FMOD_DSP_REVERB_WETMIX                  = 2; /* Wet mix.  0.0 to 1.0.  Default = 0.33 */
FMOD_DSP_REVERB_DRYMIX                  = 3; /* Dry mix.  0.0 to 1.0.  Default = 0.66 */
FMOD_DSP_REVERB_WIDTH                   = 4; /* Stereo width. 0.0 to 1.0.  Default = 1.0 */
FMOD_DSP_REVERB_MODE                    = 5; /* Mode.     0 (normal), 1 (freeze).  Default = 0 */

FMOD_DSP_ITECHO_WETDRYMIX               = 0; /* Ratio of wet (processed) signal to dry (unprocessed) signal. Must be in the range from 0.0 through 100.0 (all wet). The default value is 50. */
FMOD_DSP_ITECHO_FEEDBACK                = 1; /* Percentage of output fed back into input, in the range from 0.0 through 100.0. The default value is 50. */
FMOD_DSP_ITECHO_LEFTDELAY               = 2; /* Delay for left channel, in milliseconds, in the range from 1.0 through 2000.0. The default value is 500 ms. */
FMOD_DSP_ITECHO_RIGHTDELAY              = 3; /* Delay for right channel, in milliseconds, in the range from 1.0 through 2000.0. The default value is 500 ms. */
FMOD_DSP_ITECHO_PANDELAY                = 4; /* Value that specifies whether to swap left and right delays with each successive echo. The default value is zero, meaning no swap. Possible values are defined as 0.0 (equivalent to FALSE) and 1.0 (equivalent to TRUE).  CURRENTLY NOT SUPPORTED. */

FMOD_DSP_COMPRESSOR_THRESHOLD           = 0; /* Threshold level (dB)in the range from -60 through 0. The default value is 50. */
FMOD_DSP_COMPRESSOR_ATTACK              = 1; /* Gain reduction attack time (milliseconds), in the range from 10 through 200. The default value is 50. */
FMOD_DSP_COMPRESSOR_RELEASE             = 2; /* Gain reduction release time (milliseconds), in the range from 20 through 1000. The default value is 50. */
FMOD_DSP_COMPRESSOR_GAINMAKEUP          = 3; /* Make-up gain applied after limiting, in the range from 0.0 through 100.0. The default value is 50. */

FMOD_DSP_SFXREVERB_DRYLEVE              = 0; /* Dry Level      : Mix level of dry signal in output in mB.  Ranges from -10000.0 to 0.0.  Default is 0.0. */
FMOD_DSP_SFXREVERB_ROOM                 = 1; /* Room           : Room effect level at low frequencies in mB.  Ranges from -10000.0 to 0.0.  Default is 0.0. */
FMOD_DSP_SFXREVERB_ROOMHF               = 2; /* Room HF        : Room effect high-frequency level re. low frequency level in mB.  Ranges from -10000.0 to 0.0.  Default is 0.0. */
FMOD_DSP_SFXREVERB_ROOMROLLOFFFACTOR    = 3; /* Room Rolloff   : Like DS3D flRolloffFactor but for room effect.  Ranges from 0.0 to 10.0. Default is 10.0 */
FMOD_DSP_SFXREVERB_DECAYTIME            = 4; /* Decay Time     : Reverberation decay time at low-frequencies in seconds.  Ranges from 0.1 to 20.0. Default is 1.0. */
FMOD_DSP_SFXREVERB_DECAYHFRATIO         = 5; /* Decay HF Ratio : High-frequency to low-frequency decay time ratio.  Ranges from 0.1 to 2.0. Default is 0.5. */
FMOD_DSP_SFXREVERB_REFLECTIONSLEVEL     = 6; /* Reflections    : Early reflections level relative to room effect in mB.  Ranges from -10000.0 to 1000.0.  Default is -10000.0. */
FMOD_DSP_SFXREVERB_REFLECTIONSDELAY     = 7; /* Reflect Delay  : Delay time of first reflection in seconds.  Ranges from 0.0 to 0.3.  Default is 0.02. */
FMOD_DSP_SFXREVERB_REVERBLEVEL          = 8; /* Reverb         : Late reverberation level relative to room effect in mB.  Ranges from -10000.0 to 2000.0.  Default is 0.0. */
FMOD_DSP_SFXREVERB_REVERBDELAY          = 9; /* Reverb Delay   : Late reverberation delay time relative to first reflection in seconds.  Ranges from 0.0 to 0.1.  Default is 0.04. */
FMOD_DSP_SFXREVERB_DIFFUSION            = 10; /* Diffusion      : Reverberation diffusion (echo density) in percent.  Ranges from 0.0 to 100.0.  Default is 100.0. */
FMOD_DSP_SFXREVERB_DENSITY              = 11; /* Density        : Reverberation density (modal density) in percent.  Ranges from 0.0 to 100.0.  Default is 100.0. */
FMOD_DSP_SFXREVERB_HFREFERENCE          = 12; /* HF Reference   : Reference high frequency in Hz.  Ranges from 20.0 to 20000.0. Default is 5000.0. */

FMOD_DSP_LOWPASS_SIMPLE_CUTOFF          = 0; /* Lowpass cutoff frequency in hz.  10.0 to 22000.0.  Default = 5000.0 */

dll = argument0;
if (!file_exists(dll)) { return 0; };
/*Constants*/
dll_sxfmod_CREATESOUNDEXINFO1 = external_define(dll,"sxfmod_CREATESOUNDEXINFO1",dll_cdecl,ty_real,3,ty_string,ty_string,ty_string);
dll_sxfmod_CREATESOUNDEXINFO2 = external_define(dll,"sxfmod_CREATESOUNDEXINFO2",dll_cdecl,ty_real,11,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_CREATESOUNDEXINFO3 = external_define(dll,"sxfmod_CREATESOUNDEXINFO3",dll_cdecl,ty_real,2,ty_real,ty_real);
/*Init/General*/
dll_init = external_define(dll,"sxms_init",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_setCurrent = external_define(dll,"sxfmod_system_setCurrent",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_getSpectrum = external_define(dll,"sxfmod_getSpectrum",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getSpectrumStereo = external_define(dll,"sxfmod_system_getSpectrumStereo",dll_cdecl,ty_real,2,ty_real,ty_real);
/*FMOD Memory*/
dll_sxfmod_memory_getStats = external_define(dll,"sxfmod_memory_getStats",dll_cdecl,ty_real,1,ty_real);
/*FMOD Factory Functions*/
dll_sxfmod_system_create = external_define(dll,"sxfmod_system_create",dll_cdecl,ty_real,0);
dll_sxfmod_system_release = external_define(dll,"sxfmod_system_release",dll_cdecl,ty_real,0);
/*FMOD Pre-Init Functions*/
/*Not Currently Supported:
      dll_sxfmod_system_setFileSystem
      dll_sxfmod_system_getFileSystem*/
dll_sxfmod_system_setOutput = external_define(dll,"sxfmod_system_setOutput",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getOutput = external_define(dll,"sxfmod_system_getOutput",dll_cdecl,ty_real,0);
dll_sxfmod_system_getNumDrivers = external_define(dll,"sxfmod_system_getNumDrivers",dll_cdecl,ty_real,0);
dll_sxfmod_system_getDriverName = external_define(dll,"sxfmod_system_getDriverName",dll_cdecl,ty_string,1,ty_real);
dll_sxfmod_system_getDriverCaps = external_define(dll,"sxfmod_system_getDriverCaps",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_setDriver = external_define(dll,"sxfmod_system_setDriver",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getDriver = external_define(dll,"sxfmod_system_getDriver",dll_cdecl,ty_real,0);
dll_sxfmod_system_setDSPBufferSize = external_define(dll,"sxfmod_system_setDSPBufferSize",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_getDSPBufferSize = external_define(dll,"sxfmod_system_getDSPBufferSize",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_setHardwareChannels = external_define(dll,"sxfmod_system_setHardwareChannels",dll_cdecl,ty_real,4,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_system_getHardwareChannels = external_define(dll,"sxfmod_system_getHardwareChannels",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_setSoftwareChannels = external_define(dll,"sxfmod_system_setSoftwareChannels",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getSoftwareChannels = external_define(dll,"sxfmod_system_getSoftwareChannels",dll_cdecl,ty_real,0);
dll_sxfmod_system_setSoftwareFormat = external_define(dll,"sxfmod_system_setSoftwareFormat",dll_cdecl,ty_real,5,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_system_getSoftwareFormat = external_define(dll,"sxfmod_system_getSoftwareFormat",dll_cdecl,ty_real,1,ty_real);
/*FMOD Plugin Support*/
dll_sxfmod_system_setPluginPath = external_define(dll,"sxfmod_system_setPluginPath",dll_cdecl,ty_real,1,ty_string);
dll_sxfmod_system_loadPlugin = external_define(dll,"sxfmod_system_loadPlugin",dll_cdecl,ty_real,1,ty_string);
dll_sxfmod_system_getNumPlugins = external_define(dll,"sxfmod_system_getNumPlugins",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getPluginInfo = external_define(dll,"sxfmod_system_getPluginInfo",dll_cdecl,ty_string,3,ty_real,ty_real,ty_real);
dll_sxfmod_system_unloadPlugin = external_define(dll,"sxfmod_system_unloadPlugin",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_setOutputByPlugin = external_define(dll,"sxfmod_system_setOutputByPlugin",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getOutputByPlugin = external_define(dll,"sxfmod_system_getOutputByPlugin",dll_cdecl,ty_real,0);
/*FMOD Init/Close Functions*/
dll_sxfmod_system_init = external_define(dll,"sxfmod_system_init",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_system_close = external_define(dll,"sxfmod_system_close",dll_cdecl,ty_real,0);
/*FMOD General Post-Init Functions*/
/*Not Currently Supported:
      dll_sxfmod_system_set3DListenerAttriubtes
      dll_sxfmod_system_get3DlistenerAttributes*/
dll_sxfmod_system_update = external_define(dll,"sxfmod_system_update",dll_cdecl,ty_real,0);
dll_sxfmod_system_setSpeakerMode = external_define(dll,"sxfmod_system_setSpeakerMode",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getSpeakerMode = external_define(dll,"sxfmod_system_getSpeakerMode",dll_cdecl,ty_real,0);
dll_sxfmod_system_setSpeakerPosition = external_define(dll,"sxfmod_system_setSpeakerPosition",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_system_getSpeakerPosition = external_define(dll,"sxfmod_system_getSpeakerPosition",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_set3DSettings = external_define(dll,"sxfmod_system_set3DSettings",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_system_get3DSettings = external_define(dll,"sxfmod_system_get3DSettings",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_set3DNumListeners = external_define(dll,"sxfmod_system_set3DNumListeners",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_get3DNumListeners = external_define(dll,"sxfmod_system_get3DNumListeners",dll_cdecl,ty_real,0);
dll_sxfmod_system_setStreamBufferSize = external_define(dll,"sxfmod_system_setStreamBufferSize",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_getStreamBufferSize = external_define(dll,"sxfmod_system_getStreamBufferSize",dll_cdecl,ty_real,1,ty_real);
/*FMOD System Information Functions*/
/*Not Currently Supported:
      dll_sxfmod_system_getOutputHandle
      dll_sxfmod_system_getWaveData*/
dll_sxfmod_system_getVersion = external_define(dll,"sxfmod_system_getVersion",dll_cdecl,ty_real,0);
dll_sxfmod_system_getChannelsPlaying = external_define(dll,"sxfmod_system_getChannelsPlaying",dll_cdecl,ty_real,0);
dll_sxfmod_system_getCPUUsage = external_define(dll,"sxfmod_system_getCPUUsage",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getNumCDROMDrives = external_define(dll,"sxfmod_system_getNumCDROMDrives",dll_cdecl,ty_real,0);
dll_sxfmod_system_getCDROMDriveName = external_define(dll,"sxfmod_system_getCDROMDriveName",dll_cdecl,ty_string,2,ty_real,ty_real);
dll_sxfmod_system_getSpectrum = external_define(dll,"sxfmod_system_getSpectrum",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
/*FMOD (system) Sound/DSP/Channel/FX creation and retrieval*/
/*Not Currently Supported:
      dll_sxfmod_system_createStream (This isn't needed)
      dll_sxfmod_system_createDSP
      dll_sxfmod_system_createDSPByIndex*/
dll_sxfmod_system_createSound = external_define(dll,"sxfmod_system_createSound",dll_cdecl,ty_real,4,ty_string,ty_real,ty_real,ty_real);
dll_sxfmod_system_createDSPByType = external_define(dll,"sxfmod_system_createDSPByType",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_createDSPByIndex = external_define(dll,"sxfmod_system_createDSPByIndex",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_createChannelGroup = external_define(dll,"sxfmod_system_createChannelGroup",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_playSound = external_define(dll,"sxfmod_system_playSound",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_system_playDSP = external_define(dll,"sxfmod_system_playDSP",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_system_getChannel = external_define(dll,"sxfmod_system_getChannel",dll_cdecl,ty_real,1,ty_real);
/*FMOD (system) Reverb API*/
/*Not Currently Supported:
      dll_sxfmod_system_setReverbProperties
      dll_sxfmod_system_getReverbProperties*/
/*FMOD (system) System Level DSP Access*/
/*Not Currently Supported:
      dll_sxfmod_system_getDSPHead
      dll_sxfmod_system_lockDSP
      dll_sxfmod_system_unlockDSP*/
dll_sxfmod_system_addDSP = external_define(dll,"sxfmod_system_addDSP",dll_cdecl,ty_real,1,ty_real);
/*FMOD (system) Recording API*/
dll_sxfmod_system_setRecordDriver = external_define(dll,"sxfmod_system_setRecordDriver",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getRecordDriver = external_define(dll,"sxfmod_system_getRecordDriver",dll_cdecl,ty_real,0);
dll_sxfmod_system_getRecordNumDrivers = external_define(dll,"sxfmod_system_getRecordNumDrivers",dll_cdecl,ty_real,0);
dll_sxfmod_system_getRecordDriverName = external_define(dll,"sxfmod_system_getRecordDriverName",dll_cdecl,ty_string,1,ty_real);
dll_sxfmod_system_getRecordPosition = external_define(dll,"sxfmod_system_getRecordPosition",dll_cdecl,ty_real,0);
dll_sxfmod_system_recordStart = external_define(dll,"sxfmod_system_recordStart",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_system_recordStop = external_define(dll,"sxfmod_system_recordStop",dll_cdecl,ty_real,0);
dll_sxfmod_system_isRecording = external_define(dll,"sxfmod_system_isRecording",dll_cdecl,ty_real,0);
/*FMOD (system) Geometry API*/
/*Not Currently Supported:
      dll_sxfmod_system_createGeometry
      dll_sxfmod_system_setGeometrySettings
      dll_sxfmod_system_getGeometrySettings
      dll_sxfmod_system_loadGeometry*/
/*FMOD Network Functions*/
dll_sxfmod_system_setNetworkProxy = external_define(dll,"sxfmod_system_setNetworkProxy",dll_cdecl,ty_real,1,ty_string);
dll_sxfmod_system_getNetworkProxy = external_define(dll,"sxfmod_system_getNetworkProxy",dll_cdecl,ty_string,0);
dll_sxfmod_system_setNetworkTimeout = external_define(dll,"sxfmod_system_setNetworkTimeout",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_system_getNetworkTimeout = external_define(dll,"sxfmod_system_getNetworkTimeout",dll_cdecl,ty_real,0);
/*FMOD UserData*/
/*Not Currently Supported:
      dll_sxfmod_system_setUserData
      dll_sxfmod_system_getUserData*/
/*FMOD 'Sound' API*/
/*Not Currently Supported:
      dll_sxfmod_sound_getSystemObject
      dll_sxfmod_sound_lock
      dll_sxfmod_sound_unlock
      dll_sxfmod_sound_readData
      dll_sxfmod_sound_seekData*/
dll_sxfmod_sound_release = external_define(dll,"sxfmod_sound_release",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_sound_setDefaults = external_define(dll,"sxfmod_sound_setDefaults",dll_cdecl,ty_real,5,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_sound_getDefaults = external_define(dll,"sxfmod_sound_getDefaults",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_setVariations = external_define(dll,"sxfmod_sound_setVariations",dll_cdecl,ty_real,4,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_sound_getVariations = external_define(dll,"sxfmod_sound_getVariations",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_set3DMinMaxDistance = external_define(dll,"sxfmod_sound_set3DMinMaxDistance",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_sound_get3DMinMaxDistance = external_define(dll,"sxfmod_sound_get3DMinMaxDistance",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_set3DConeSettings = external_define(dll,"sxfmod_sound_set3DConeSettings",dll_cdecl,ty_real,4,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_sound_get3DConeSettings = external_define(dll,"sxfmod_sound_get3DConeSettings",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_setSubSound = external_define(dll,"sxfmod_sound_setSubSound",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_sound_getSubSound = external_define(dll,"sxfmod_sound_getSubSound",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_sound_getName = external_define(dll,"sxfmod_sound_getName",dll_cdecl,ty_string,1,ty_real);
dll_sxfmod_sound_getLength = external_define(dll,"sxfmod_sound_getLength",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_getFormat = external_define(dll,"sxfmod_sound_getFormat",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_getNumSubSounds = external_define(dll,"sxfmod_sound_getNumSubSounds",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_sound_getNumTags = external_define(dll,"sxfmod_sound_getNumTags",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_getTag = external_define(dll,"sxfmod_sound_getTag",dll_cdecl,ty_string,3,ty_real,ty_real,ty_real);
dll_sxfmod_sound_getOpenState = external_define(dll,"sxfmod_sound_getOpenState",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_setMode = external_define(dll,"sxfmod_sound_setMode",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_getMode = external_define(dll,"sxfmod_sound_getMode",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_sound_setLoopCount = external_define(dll,"sxfmod_sound_setLoopCount",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_sound_getLoopCount = external_define(dll,"sxfmod_sound_getLoopCount",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_sound_setLoopPoints = external_define(dll,"sxfmod_sound_setLoopPoints",dll_cdecl,ty_real,5,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_sound_getLoopPoints = external_define(dll,"sxfmod_sound_getLoopPoints",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
/*FMOD (sound) UserData*/
/*Not Currently Supported:
      dll_sxfmod_sound_setUserData
      dll_sxfmod_sound_getUserData*/
/*FMOD 'Channel' API*/
/*Not Currently Supported:
      dll_sxfmod_channel_getSystemObject
      dll_sxfmod_channel_setReverbProperties
      dll_sxfmod_channel_getReverbProperties
      dll_sxfmod_channel_getCurrentSound
      dll_sxfmod_channel_getWaveData
      dll_sxfmod_channel_setCallback
      dll_sxfmod_channel_getDSPHead
      dll_sxfmod_channel_setNextSound
      dll_sxfmod_channel_getNextSound
      dll_sxfmod_channel_setUserData
      dll_sxfmod_channel_getUserData*/
dll_sxfmod_channel_stop = external_define(dll,"sxfmod_channel_stop",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setPaused = external_define(dll,"sxfmod_channel_setPaused",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getPaused = external_define(dll,"sxfmod_channel_getPaused",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setVolume = external_define(dll,"sxfmod_channel_setVolume",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getVolume = external_define(dll,"sxfmod_channel_getVolume",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setFrequency = external_define(dll,"sxfmod_channel_setFrequency",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getFrequency = external_define(dll,"sxfmod_channel_getFrequency",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setPan = external_define(dll,"sxfmod_channel_setPan",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getPan = external_define(dll,"sxfmod_channel_getPan",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setDelay = external_define(dll,"sxfmod_channel_setDelay",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_channel_getDelay = external_define(dll,"sxfmod_channel_getDelay",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_setSpeakerMix = external_define(dll,"sxfmod_channel_setSpeakerMix",dll_cdecl,ty_real,9,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channel_getSpeakerMix = external_define(dll,"sxfmod_channel_getSpeakerMix",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_setSpeakerLevels = external_define(dll,"sxfmod_channel_setSpeakerLevels",dll_cdecl,ty_real,11,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channel_getSpeakerLevels = external_define(dll,"sxfmod_channel_getSpeakerLevels",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_channel_setMute = external_define(dll,"sxfmod_channel_setMute",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getMute = external_define(dll,"sxfmod_channel_getMute",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setPriority = external_define(dll,"sxfmod_channel_setPriority",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getPriority = external_define(dll,"sxfmod_channel_getPriority",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setPosition = external_define(dll,"sxfmod_channel_setPosition",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_channel_getPosition = external_define(dll,"sxfmod_channel_getPosition",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_setChannelGroup = external_define(dll,"sxfmod_channel_setChannelGroup",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_set3DAttributes = external_define(dll,"sxfmod_channel_set3DAttributes",dll_cdecl,ty_real,5,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channel_get3DAttributes = external_define(dll,"sxfmod_channel_get3DAttributes",dll_cdecl,ty_string,2,ty_real,ty_real);
dll_sxfmod_channel_set3DMinMaxDistance = external_define(dll,"sxfmod_channel_set3DMinMaxDistance",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_channel_get3DMinMaxDistance = external_define(dll,"sxfmod_channel_get3DMinMaxDistance",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_set3DConeSettings = external_define(dll,"sxfmod_channel_set3DConeSettings",dll_cdecl,ty_real,4,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channel_get3DConeSettings = external_define(dll,"sxfmod_channel_get3DConeSettings",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_set3DConeOrientation = external_define(dll,"sxfmod_channel_set3DConeOrientation",dll_cdecl,ty_real,4,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channel_get3DConeOrientation = external_define(dll,"sxfmod_channel_get3DConeOrientation",dll_cdecl,ty_string,1,ty_real);
dll_sxfmod_channel_set3DOcclusion = external_define(dll,"sxfmod_channel_set3DOcclusion",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_channel_get3DOcclusion = external_define(dll,"sxfmod_channel_get3DOcclusion",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_set3DSpread = external_define(dll,"sxfmod_channel_set3DSpread",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_get3DSpread = external_define(dll,"sxfmod_channel_get3DSpread",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_addDSP = external_define(dll,"sxfmod_channel_addDSP",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_isPlaying = external_define(dll,"sxfmod_channel_isPlaying",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_isVirtual = external_define(dll,"sxfmod_channel_isVirtual",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_getAudibility = external_define(dll,"sxfmod_channel_getAudibility",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_getSpectrum = external_define(dll,"sxfmod_channel_getSpectrum",dll_cdecl,ty_real,4,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channel_getIndex = external_define(dll,"sxfmod_channel_getIndex",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setMode = external_define(dll,"sxfmod_channel_setMode",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getMode = external_define(dll,"sxfmod_channel_getMode",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setLoopCount = external_define(dll,"sxfmod_channel_setLoopCount",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channel_getLoopCount = external_define(dll,"sxfmod_channel_getLoopCount",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channel_setLoopPoints = external_define(dll,"sxfmod_channel_setLoopPoints",dll_cdecl,ty_real,5,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channel_getLoopPoints = external_define(dll,"sxfmod_channel_getLoopPoints",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
/*FMOD 'ChannelGroup' API*/
/*Not Currently Supported:
      dll_sxfmod_channelGroup_GetSystemObject
      dll_sxfmod_channelGroup_OverrideReverbProperties
      dll_sxfmod_channelGroup_GetGroup
      dll_sxfmod_channelGroup_GetDSPHead
      dll_sxfmod_channelGroup_GetName
      dll_sxfmod_channelGroup_GetChannel
      dll_sxfmod_channelGroup_GetWaveData
      dll_sxfmod_channelGroup_SetUserData
      dll_sxfmod_channelGroup_GetUserData
*/
dll_sxfmod_channelGroup_release = external_define(dll,"sxfmod_channelGroup_release",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channelGroup_setVolume = external_define(dll,"sxfmod_channelGroup_setVolume",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_getVolume = external_define(dll,"sxfmod_channelGroup_getVolume",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channelGroup_setPitch = external_define(dll,"sxfmod_channelGroup_setPitch",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_getPitch = external_define(dll,"sxfmod_channelGroup_getPitch",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channelGroup_stop = external_define(dll,"sxfmod_channelGroup_stop",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channelGroup_overridePaused = external_define(dll,"sxfmod_channelGroup_overridePaused",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_overrideVolume = external_define(dll,"sxfmod_channelGroup_overrideVolume",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_overrideFrequency = external_define(dll,"sxfmod_channelGroup_overrideFrequency",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_overridePan = external_define(dll,"sxfmod_channelGroup_overridePan",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_overrideMute = external_define(dll,"sxfmod_channelGroup_overrideMute",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_override3DAttributes = external_define(dll,"sxfmod_channelGroup_override3DAttributes",dll_cdecl,ty_real,5,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channelGroup_overrideSpeakerMix = external_define(dll,"sxfmod_channelGroup_overrideSpeakerMix",dll_cdecl,ty_real,9,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_channelGroup_addGroup = external_define(dll,"sxfmod_channelGroup_addGroup",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_getNumGroups = external_define(dll,"sxfmod_channelGroup_getNumGroups",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channelGroup_addDSP = external_define(dll,"sxfmod_channelGroup_addDSP",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_channelGroup_getNumChannels = external_define(dll,"sxfmod_channelGroup_getNumChannels",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_channelGroup_getSpectrum = external_define(dll,"sxfmod_channelGroup_getSpectrum",dll_cdecl,ty_real,4,ty_real,ty_real,ty_real,ty_real);

/*FMOD 'DSP' API*/
/*Not Currently Supported:
      dll_sxfmod_dsp_GetSystemObject()
      dll_sxfmod_dsp_AddInput()
      dll_sxfmod_dsp_DisconnectFrom()
      dll_sxfmod_dsp_GetInput()
      dll_sxfmod_dsp_GetOutput()
      dll_sxfmod_dsp_SetInputLevels()
      dll_sxfmod_dsp_GetInputLevels()
      dll_sxfmod_dsp_SetOutputLevels()
      dll_sxfmod_dsp_GetOutputLevels()
      dll_sxfmod_dsp_SetUserData()
      dll_sxfmod_dsp_GetUserData()
*/
dll_sxfmod_dsp_release = external_define(dll,"sxfmod_dsp_release",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_remove = external_define(dll,"sxfmod_dsp_remove",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_getNumInputs = external_define(dll,"sxfmod_dsp_getNumInputs",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_getNumOutputs = external_define(dll,"sxfmod_dsp_getNumOutputs",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_setInputMix = external_define(dll,"sxfmod_dsp_setInputMix",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_dsp_getInputMix = external_define(dll,"sxfmod_dsp_getInputMix",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_dsp_setOutputMix = external_define(dll,"sxfmod_dsp_setOutputMix",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_dsp_getOutputMix = external_define(dll,"sxfmod_dsp_getOutputMix",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_dsp_setActive = external_define(dll,"sxfmod_dsp_setActive",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_dsp_getActive = external_define(dll,"sxfmod_dsp_getActive",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_setBypass = external_define(dll,"sxfmod_dsp_setBypass",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_dsp_getBypass = external_define(dll,"sxfmod_dsp_getBypass",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_reset = external_define(dll,"sxfmod_dsp_reset",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_setParameter = external_define(dll,"sxfmod_dsp_setParameter",dll_cdecl,ty_real,3,ty_real,ty_real,ty_real);
dll_sxfmod_dsp_getParameter = external_define(dll,"sxfmod_dsp_getParameter",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_dsp_getNumParameters = external_define(dll,"sxfmod_dsp_getNumParameters",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_getParameterInfo = external_define(dll,"sxfmod_dsp_getParameterInfo",dll_cdecl,ty_string,3,ty_real,ty_real,ty_real);
dll_sxfmod_dsp_showConfigDialog = external_define(dll,"sxfmod_dsp_showConfigDialog",dll_cdecl,ty_real,2,ty_real,ty_real);
dll_sxfmod_dsp_getInfo = external_define(dll,"sxfmod_dsp_getInfo",dll_cdecl,ty_string,2,ty_real,ty_real);
dll_sxfmod_dsp_getType = external_define(dll,"sxfmod_dsp_getType",dll_cdecl,ty_real,1,ty_real);
dll_sxfmod_dsp_setDefaults = external_define(dll,"sxfmod_dsp_setDefaults",dll_cdecl,ty_real,5,ty_real,ty_real,ty_real,ty_real,ty_real);
dll_sxfmod_dsp_getDefaults = external_define(dll,"sxfmod_dsp_getDefaults",dll_cdecl,ty_real,2,ty_real,ty_real);

/*FMOD 'Geometry' API*/
/*Not Currently Implimented*/

/*WinAmp API*/
dll_sxwamp_init = external_define(dll,"sxwamp_init",dll_cdecl,ty_real,0);
dll_sxwamp_input_remove = external_define(dll,"sxwamp_input_remove",dll_cdecl,ty_real,0);
dll_sxwamp_output_remove = external_define(dll,"sxwamp_output_remove",dll_cdecl,ty_real,0);
dll_sxwamp_close = external_define(dll,"sxwamp_close",dll_cdecl,ty_real,0);
dll_sxwamp_input_load = external_define(dll,"sxwamp_input_load",dll_cdecl,ty_real,1,ty_string);
dll_sxwamp_output_load = external_define(dll,"sxwamp_output_load",dll_cdecl,ty_real,1,ty_string);
dll_sxwamp_stop = external_define(dll,"sxwamp_stop",dll_cdecl,ty_real,0);
dll_sxwamp_play = external_define(dll,"sxwamp_play",dll_cdecl,ty_real,1,ty_string);
dll_sxwamp_isPlaying = external_define(dll,"sxwamp_isPlaying",dll_cdecl,ty_real,0);
dll_sxwamp_setPaused = external_define(dll,"sxwamp_setPaused",dll_cdecl,ty_real,1,ty_real);
dll_sxwamp_getPaused = external_define(dll,"sxwamp_getPaused",dll_cdecl,ty_real,0);
dll_sxwamp_getLength = external_define(dll,"sxwamp_getLength",dll_cdecl,ty_real,0);
dll_sxwamp_getTime = external_define(dll,"sxwamp_getTime",dll_cdecl,ty_real,0);
dll_sxwamp_setTime = external_define(dll,"sxwamp_setTime",dll_cdecl,ty_real,1,ty_real);
dll_sxwamp_getVolume = external_define(dll,"sxwamp_getVolume",dll_cdecl,ty_real,0);
dll_sxwamp_setVolume = external_define(dll,"sxwamp_setVolume",dll_cdecl,ty_real,1,ty_real);
dll_sxwamp_setPan = external_define(dll,"sxwamp_setPan",dll_cdecl,ty_real,1,ty_real);
dll_sxwamp_getConfigure = external_define(dll,"sxwamp_getConfigure",dll_cdecl,ty_real,1,ty_real);
dll_sxwamp_getAbout = external_define(dll,"sxwamp_getAbout",dll_cdecl,ty_real,1,ty_real);
dll_sxwamp_getExtentions = external_define(dll,"sxwamp_getExtentions",dll_cdecl,ty_string,0);

/*Setup*/
return external_call(dll_init,window_handle(),argument1); /*,filename_change_ext(filename_name(parameter_string(0)),""));*/
