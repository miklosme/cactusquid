package com.adultswim.Preroll
{
   import flash.display.Sprite;
   import flash.net.*;
   
   public class GetVars extends Sprite
   {
      
      private var oRoot:Object = GlobalVarContainer.vars.root;
      
      private var my_lc:LocalConnection = new LocalConnection();
      
      public function GetVars()
      {
         super();
         trace("~~~~",this.oRoot,GlobalVarContainer.vars.strBase);
         switch(this.oRoot.loaderInfo.parameters.strBase)
         {
            case undefined:
            case null:
            case "":
               GlobalVarContainer.vars.strBase = "http://i.cdn.turner.com/adultswim/games/hs/" + GlobalVarContainer.vars.gameName + "/";
               break;
            default:
               try
               {
                  GlobalVarContainer.vars.strBase = this.oRoot.loaderInfo.parameters.strBase;
               }
               catch(e:Error)
               {
               }
         }
         switch(this.oRoot.loaderInfo.parameters.strDomain)
         {
            case undefined:
            case null:
            case "":
               GlobalVarContainer.vars.strDomain = this.my_lc.domain;
               break;
            default:
               try
               {
                  GlobalVarContainer.vars.strDomain = this.oRoot.loaderInfo.parameters.strDomain;
               }
               catch(e:Error)
               {
               }
         }
      }
   }
}

