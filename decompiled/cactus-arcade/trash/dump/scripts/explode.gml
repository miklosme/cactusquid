chance=floor(random(3))
if chance=0 sound_play(expl1)
if chance=1 sound_play(expl2)
if chance=2 sound_play(expl3)
repeat (3) instance_create(x-12+random(24),y-12+random(24),explosion)
if gameplay.shake<10 gameplay.shake+=2
