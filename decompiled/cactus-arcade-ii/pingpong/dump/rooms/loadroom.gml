// room loadroom creation code
bgm_Init()
global.song1=bgm_LoadMod("Ping1.it")
global.song2=bgm_LoadMod("Ping2.it")
instance_create(0,0,objExit)
global.start=1
room_goto_next()
