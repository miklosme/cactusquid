// Generated from decompiled/hot-throttle/scripts/hi_score.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { ExternalInterface, MD5, URLRequest, URLVariables, as3CoerceString, navigateToURL } from "@cactusquid/flixel";

export class hi_score {
  static toString(): string { return "[class hi_score]"; }
  constructor() {
  }
  public static submit(param1: any, param2: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    var request: any = null;
    var gameID: any = as3CoerceString(param1);
    var score: any = Number(param2);
    var strURI: any = as3CoerceString(ExternalInterface.call("getLittleServer"));
    var nGameId: any = as3CoerceString(gameID);
    var nScore: any = Number(score);
    var nTime: any = Number(Number(ExternalInterface.call("getSrvrTime")));
    var strTime: any = as3CoerceString(nTime.toString());
    var strN1: any = as3CoerceString(strTime.substr(-3, 3));
    var strN2: any = as3CoerceString(strTime.substr(-4, 3));
    var n1: any = Number(Number(parseInt(strN1)));
    var n2: any = Number(Number(parseInt(strN2)));
    var nAlgo: any = Number(n1 * n2 * nScore + nScore);
    var strToPass: any = as3CoerceString(nGameId + "," + nScore + "," + nTime + "," + nAlgo);
    var encrypted_data: any = as3CoerceString(MD5.hash(strToPass));
    var submission_data: any = as3CoerceString("score=" + nScore + "|gameId=" + nGameId + "|timestamp=" + nTime + "|key=" + encrypted_data);
    var variables: any = new (URLVariables as any)();
    variables.attr1 = submission_data;
    request = new (URLRequest as any)(strURI);
    request.data = variables;
    try {
      navigateToURL(request, "_self");
    } catch (e: any) {
    }
    return as3CoerceString(submission_data);
  }
}
