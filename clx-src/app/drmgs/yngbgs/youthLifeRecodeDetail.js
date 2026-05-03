/************************************************
 * @파일명 : youthLifeRecodeDetail.js
 * @프로그램명 :  
 * @작성자 : lee.taeho
 * @작성일자: 2022. 7. 14. 오후 3:37:32
 * @수정로그 : 
 * [일자, 수정자] 내용
 - 수정 : 2022. 7. 14. lee.taeho
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var trprInfoNo = "";
//=================================================================================
// [Function]
//================================================================================= 


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * "개인정보" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/PersonalInfoManage", "개인정보관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * "원스크린" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
    var btn5 = e.control;
    var sendValue = {"TRPR_INFO_NO" : trprInfoNo};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    console.log("onBodyLoad 부모화면 시작 :::::" + app.getAppProperty("data") );

    var data = app.getAppProperty("data");
    var emb1 = app.lookup("embapp1");
    var emb2 = app.lookup("embapp2");
    var emb3 = app.lookup("embapp3");
    trprInfoNo = data.TRPR_INFO_NO;
    var mdfcnButton = app.getAppProperty("mdfcnButton");
    console.log("mdfcnButton = ", mdfcnButton);
    emb1.ready(function(){
        if(emb1.hasAppMethod("doLoadStart")){
            emb1.callAppMethod("doLoadStart", data);
        }
        if(mdfcnButton != "Y"){
            emb1.callAppMethod("setReadonly");
        }
    })
    emb2.ready(function(){
        if(emb2.hasAppMethod("doLoadStart")){
            emb2.callAppMethod("doLoadStart", data);
        }
        if(mdfcnButton != "Y"){
            emb2.callAppMethod("setReadonly");
        }
    })
    emb3.ready(function(){
        if(emb3.hasAppMethod("doLoadStart")){
          emb3.callAppMethod("doLoadStart", data);
        }
        if(mdfcnButton != "Y"){
            emb3.callAppMethod("setReadonly");
        }
    })
    
    if(mdfcnButton != "Y"){
        emb1.callAppMethod("setReadonly");
        //emb2.callAppMethod("setReadonly");
        //emb3.callAppMethod("setReadonly");
    }    
}

/*
 * "수정" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    var tabItem = app.lookup("tab1").getSelectedTabItem().id;
    if(tabItem == "1"){
        app.lookup("embapp1").callAppMethod("doYngbsInfoSave", "main");    
    }
    
}

/*
 * "닫기" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e){
    var btn14 = e.control;
    /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}
