i=0
repeat (argument0)
{
rate[i]=1+floor(random(4))+floor(random(1))*floor(random(20))+floor(random(1)*floor(random(40)))
if rate[i]>50 {maxammo[i]=1+floor(random(14)) gpower[i]=(16-maxammo[i])+(50/random(rate[i]+maxammo[i]))} else {maxammo[i]=10+floor(random(50)) gpower[i]=(random(rate[i]+maxammo[i])/5+1)}
mreload[i]=30+maxammo[i]+(maxammo[i]*floor(random(gpower[i])))
shotgun[i]=round(random(0.6))
if rate[i]>5 or shotgun[i]=0 projectile[i]=floor(random(6)) else projectile[i]=floor(random(4))
accuracy[i]=random(rate[i]*0.5)
shotspeed[i]=7+random(2)-random(rate)*0.05
price[i]=10000+(((60/rate[i])*(gpower[i]*(1+(shotgun[i]*5))))*100-(mreload[i]-maxammo[i])*10-accuracy[i]*10)+maxammo[i]*5
//price=((gpower*100)*(maxammo*10)+((30+maxammo+(maxammo*gpower))-mreload)*500+((100-rate)*100)-accuracy*10)-(rate*rate*rate*10)
//price=((10000+round(price*0.01))*0.1)*((1+shotgun)*5)
price[i]=floor(price[i]*(1+(projectile[i]*projectile[i])*0.5))+round(5000*(60/rate[i]))
i+=1
}
