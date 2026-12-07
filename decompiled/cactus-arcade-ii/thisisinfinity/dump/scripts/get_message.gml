chance=floor(random(5))
if global.level=1 and room=rmForest {
if chance=0 return "IS IT WORKING?"
if chance=1 return "HE'S TOTALY OUT OF IT"
if chance=2 return "I DON'T KNOW..."
if chance=3 return "YOU SURE HE'S OK?"
if chance=4 return "NOTHING'S HAPPENING"
}
if global.level=2 and room=rmForest {
if chance=0 return "HE'S TWITCHING"
if chance=1 return "LOOK AT HIS EYES..."
if chance=2 return "IT MUST BE WORKING"
if chance=3 return "CAN HE HEAR US?"
if chance=4 return "I'M NOT SURE"
}
if global.level=3 and room=rmForest {
if chance=0 return "LET'S GIVE HIM MORE"
if chance=1 return "GIVE IT TO HIM"
if chance=2 return "I'M SURE HE'LL BE FINE"
if chance=3 return "HE LOOKS OK"
if chance=4 return "WE NEED TO KNOW"
}
if global.level=4 and room=rmForest {
if chance=0 return "HE'S GLOWING"
if chance=1 return "HE'S CHANGING COLOR"
if chance=2 return "THIS IS BAD"
if chance=3 return "THERE'S FLUID COMING OUT"
if chance=4 return "WHAT IS THAT?"
}
return ""
