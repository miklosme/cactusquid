// room rmInit creation code
d3d_start()
bgm_Init()
global.song1=bgm_Load("song1.mp3",false)
global.song2=bgm_Load("song2.mp3",false)
bgm_Play(global.song2,true)
sound_loop(sndBG)
global.wind=0
global.zoom=0
global.rotation=0
global.level=0
sleep(2900)
room_goto_next()
