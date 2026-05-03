/************************************************
 * @파일명 : LogViewErrorDetail.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 1. 오후 4:32:20
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.2. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue["data"]) {
        
        //var dmData = app.lookup("dmData");

        //dmData.setValue("LOG_MNG_NO", voInitValue["data"]["LOG_MNG_NO"]);
        //dmData.setValue("URL_ADDR", voInitValue["data"]["URL_ADDR"]);
        //dmData.setValue("CLSSA_NM", voInitValue["data"]["CLSSA_NM"]);
        //dmData.setValue("METHDA_NM", voInitValue["data"]["METHDA_NM"]);
        //dmData.setValue("ERR_MSSAGE_CN", voInitValue["data"]["ERR_MSSAGE_CN"]);
        //dmData.setValue("METHDA_CALL_LIST_CN", voInitValue["data"]["METHDA_CALL_LIST_CN"]);
        //dmData.setValue("MENU_NM", voInitValue["data"]["MENU_NM"]);
        //dmData.setValue("UP_MENU_NM", voInitValue["data"]["UP_MENU_NM"]);
        //dmData.setValue("PROGRM_ID", voInitValue["data"]["PROGRM_ID"]);
        //dmData.setValue("DMND_IP_ADDR", voInitValue["data"]["DMND_IP_ADDR"]);
        //dmData.setValue("FRST_RGTR_ID", voInitValue["data"]["FRST_RGTR_ID"]);
        //dmData.setValue("FRST_REG_DT", voInitValue["data"]["FRST_REG_DT"]);
        //dmData.setValue("FRST_RGTR_NM", voInitValue["data"]["FRST_RGTR_NM"]);
        //dmData.setValue("LAST_MDFR_ID", voInitValue["data"]["LAST_MDFR_ID"]);
        //dmData.setValue("LAST_MDFCN_DT", voInitValue["data"]["LAST_MDFCN_DT"]);
        //dmData.setValue("FORM_DATA", voInitValue["data"]["FORM_DATA"]);

        //util.Control.redraw(app, ["grpData"]);
        
        var dmParam = app.lookup("dmParam");
        dmParam.setValue("LOG_MNG_NO", voInitValue["data"]["LOG_MNG_NO"]);
        
        util.Submit.send(app, "subErrorView", function(pbSuccess) {
            if (pbSuccess) {
                
                util.Control.redraw(app, ["grpData"]);
            }
        });
        
    } else if (voInitValue["LOG_MNG_NO"]) {
        
        var dmParam = app.lookup("dmParam");
        dmParam.setValue("LOG_MNG_NO", voInitValue["LOG_MNG_NO"]);
        
        util.Submit.send(app, "subErrorView", function(pbSuccess) {
        	if (pbSuccess) {
        		
        		util.Control.redraw(app, ["grpData"]);
        	}
        });
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}
