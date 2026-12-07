/*Correct Time Script v1.1
By: Brandon 'Shaltif' Rohrer
============================
Argument0 - REAL - Time in milliseconds
-
Return - STRING - Time in MM:SS Format
*/
var ones, tens, huns; tens[0] = ""; tens[1] = "0";
huns = argument0 div 60000; ones = (argument0 div 1000) - huns * 60;
return string(huns)+":"+tens[(ones<10)]+string(ones);
