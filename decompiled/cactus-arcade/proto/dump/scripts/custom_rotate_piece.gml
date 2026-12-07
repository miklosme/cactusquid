if rotype[i]=0
{
if mlink[i]=0
{
angle3[i]+=zrotate[i]
xangle3[i]+=xrotate[i]
yangle3[i]+=yrotate[i]
}
else
{
angle3[i]+=zrotate[i]*speed
xangle3[i]+=xrotate[i]*speed
yangle3[i]+=yrotate[i]*speed
}
}
if sway[i]=1
{
if connect[i]>-1 and connect[i]<parts
{
if xinherit[i]=1 xangle2[i]=lengthdir_x(xsway[i],xangle3[i])+xangle[connect[i]]+xangle2[connect[i]] else xangle2[i]=lengthdir_x(xsway[i],xangle3[i])
if yinherit[i]=1 yangle2[i]=lengthdir_x(ysway[i],yangle3[i])+yangle[connect[i]]+yangle2[connect[i]] else yangle2[i]=lengthdir_x(ysway[i],yangle3[i])
if zinherit[i]=1 angle2[i]=lengthdir_x(zsway[i],angle3[i])+angle[connect[i]]+angle2[connect[i]] else angle2[i]=lengthdir_x(zsway[i],angle3[i])
}
else
{
angle2[i]=lengthdir_x(zsway[i],angle3[i])
xangle2[i]=lengthdir_x(xsway[i],xangle3[i])
yangle2[i]=lengthdir_x(ysway[i],yangle3[i])
}
}
else
{
if connect[i]>-1 and connect[i]<parts
{
if xinherit[i]=1 xangle2[i]=xangle3[i]+xangle[connect[i]]+xangle2[connect[i]] else xangle2[i]=xangle3[i]
if yinherit[i]=1 yangle2[i]=yangle3[i]+yangle[connect[i]]+yangle2[connect[i]] else yangle2[i]=yangle3[i]
if zinherit[i]=1 angle2[i]=angle3[i]+angle[connect[i]]+angle2[connect[i]] else angle2[i]=angle3[i]
}
else
{
xangle2[i]=xangle3[i]
angle2[i]=angle3[i]
yangle2[i]=yangle3[i]
}
}
