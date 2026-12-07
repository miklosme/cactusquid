words=1+round(random(2))
name=""
ii=0
repeat words
{
name+=word[floor(random(i))] 
ii+=1
if ii<words-1 
{
chance=floor(random(3))
if chance=0 name+=" "
if chance=1 name+="-"
}
else name+=" "
}
if round(random(2))>1 or words=1
{
name+=last[index4]+" "
}
repeat 2+floor(random(3))
{
type=round(random(1))
if type=0 name+=chr(48+random(9)) else name+=chr(65+random(25))
}
