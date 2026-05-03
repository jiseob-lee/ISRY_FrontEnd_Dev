/************************************************
 * @파일명 : cnsltntEvlMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 12. 15. 오후 5:19:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    var userGroupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    
    if (userGroupAuthrtSeCd == "340") {
        
        // 평가대상 여부 확인
        util.Submit.send(app, "subApraiIdntyInq", function(){
            
            var vmReturn = app.lookup("dmReturn");
            var vaResultVal = app.lookup("dmReturn").getValue("RESULT_VAL");
            
            // sessionID와 일치하는 평가지 존재시 평가서 관리 OPEN
            if(vaResultVal == "1") {
                
                var initValue = {
                    
                    EVFO_MNG_SN : vmReturn.getValue("EVFO_MNG_SN")
                    , APRAI_MNG_DTL_SN : vmReturn.getValue("APRAI_MNG_DTL_SN")
                    
                };
                
                util.Dialog.open(app, "app/couns/mngr/consultantabltymng/aprslMng_dtl_dtl", "평가서 관리", 940, 500, function(){
                    
                }, initValue);
                
            }
            
            mdiCloes();
            
        });
        
        
    } else if (userGroupAuthrtSeCd == "310" || userGroupAuthrtSeCd == "320") {
        
        util.Msg.alert(app, "관리자는 관리자 메뉴에서 확인해주십시오.", null, function(){
            
            
            util.openMainMenu(app, "app/couns/mngr/consultantabltymng/aprslMng", "평가서 관리", null);
            mdiCloes();
            
        }, "안내");
        
    } else {
        
        util.Msg.alert(app, "평가자가 아닙니다.", null, null, "안내");
        mdiCloes();
        
    }
    
}

function mdiCloes(){
     /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}