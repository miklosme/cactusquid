last=sprite_index
if sprite_index=sprZombie
{
sound_play(explode1)
sprite_index=choose(sprZombieNoArm,sprZombieNoArm,sprZombieNoHead,sprZombieNoHead,sprZombieNoStommach,sprZombieNoStommach,sprZombie,sprZombie,sprZombie,sprZombieNothing)
if !sprite_index=last repeat(10) instance_create(x-16+random(32),y-16+random(32),objExplosion)
return 1
}
if sprite_index=sprZombieNoStommach
{
sound_play(explode1)
sprite_index=choose(sprZombieNoStommachNoArm,sprZombieNoStommachNoHead,sprZombieNoStommach,sprZombieNothing)
if !sprite_index=last repeat(10) instance_create(x-16+random(32),y-16+random(32),objExplosion)
return 1
}
if sprite_index=sprZombieNoArm
{
sound_play(explode1)
sprite_index=choose(sprZombieNoStommachNoArm,sprZombieNoHeadNoArm,sprZombieNoArm,sprZombieNothing)
if !sprite_index=last repeat(10) instance_create(x-16+random(32),y-16+random(32),objExplosion)
return 1
}
if sprite_index=sprZombieNoHead
{
sound_play(explode1)
sprite_index=choose(sprZombieNoHeadNoArm,sprZombieNoStommachNoHead,sprZombieNoHead,sprZombieNothing)
if !sprite_index=last repeat(10) instance_create(x-16+random(32),y-16+random(32),objExplosion)
return 1
}
