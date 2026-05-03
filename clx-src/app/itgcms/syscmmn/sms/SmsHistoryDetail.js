/************************************************
 * @파일명 : SmsHistoryDetail.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 8. 23. 오전 10:58:23
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
    
    //console.log("voInitValue", voInitValue);
    
    var dmData = app.lookup("dmData");
    
    //dmData.build(voInitValue);
    dmData.setValue("SNDNG_STTS_NM", voInitValue["SNDNG_STTS_NM"]);
    dmData.setValue("REQ_DATE", voInitValue["REQ_DATE"]);
    dmData.setValue("CALL_TO", voInitValue["CALL_TO"]);
    dmData.setValue("CALL_FROM", voInitValue["CALL_FROM"]);
    dmData.setValue("SMS_TXT", voInitValue["SMS_TXT"]);
    dmData.setValue("MSG_TYPE", voInitValue["MSG_TYPE"]);
    dmData.setValue("LMS_TXT", voInitValue["LMS_TXT"]);
    dmData.setValue("USER_ID", voInitValue["USER_ID"]);
    dmData.setValue("USER_NAME", voInitValue["USER_NAME"]);
    dmData.setValue("MSG_TYPE", voInitValue["MSG_TYPE"]);
    dmData.setValue("RSLT_CODE2", voInitValue["RSLT_CODE2"]);
    
    dmData.setValue("MSG_SEQ", voInitValue["MSG_SEQ"]);
    dmData.setValue("CONT_SEQ", voInitValue["CONT_SEQ"]);
    
    
    var userId1 = util.Auth.getUserInfo(app, "USER_ID");
    var userId2 = voInitValue["USER_ID"];
    
    var sendStatus = voInitValue["SNDNG_STTS_NM"];
    
    if (sendStatus == "발송예약" && userId1 == userId2) {
        app.lookup("btn1").visible = true;
    }
    
    //console.log("dmData", dmData.getDatas());
    
    util.Control.redraw(app, ["grp5"]);
    
    //if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    //}
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
    	if (pbSuccess) {
    		util.Control.redraw(app, ["cmb1"]);
    	}
    });
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}

/*
 * "발송 취소" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    util.Msg.confirm(app, "발송 예약을 취소하시겠습니까?", null, function() {
        
        util.Submit.send(app, "subCancel", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "발송 예약이 취소되었습니다.", "발송 예약 취소", function() { 
                    app.getHost().returnValue = "cancel";
                    app.close();
                }, "알림");
            }
        });
    }, function() {
        return;
    }, "발송 예약 취소 확인");
    
}
