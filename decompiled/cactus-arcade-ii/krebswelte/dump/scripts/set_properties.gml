global.rate=1+floor(random(4))+floor(random(1))*floor(random(20))+floor(random(1)*floor(random(40)))
if global.rate>50 {global.maxammo=1+floor(random(14)) global.gpower=(16-global.maxammo)+(50/random(global.rate+global.maxammo))} else {global.maxammo=10+floor(random(50)) global.gpower=(random(global.rate+global.maxammo)/5+1)}
global.mreload=30+global.maxammo+(global.maxammo*floor(random(global.gpower)))
global.shotgun=round(random(0.6))
if global.rate>5 or global.shotgun=0 global.projectile=floor(random(6)) else global.projectile=floor(random(4))
global.accuracy=random(global.rate*0.5)
global.shotspeed=7+random(2)-random(global.rate)*0.05
global.price=10000+(((60/global.rate)*(global.gpower*(1+(global.shotgun*5))))*100-(global.mreload-global.maxammo)*10-global.accuracy*10)+global.maxammo*5
//price=((gpower*100)*(maxammo*10)+((30+maxammo+(maxammo*gpower))-mreload)*500+((100-rate)*100)-accuracy*10)-(rate*rate*rate*10)
//price=((10000+round(price*0.01))*0.1)*((1+shotgun)*5)
global.price=floor(global.price)+floor(global.price*((1+global.projectile)*0.5))+round(5000*(60/rate[i]))
