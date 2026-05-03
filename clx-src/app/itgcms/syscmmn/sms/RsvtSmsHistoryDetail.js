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
    
    var dmData = app.lookup("dmData");
    
    //dmData.build(voInitValue);
    dmData.setValue("TRPR_INFO_NO", voInitValue["TRPR_INFO_NO"]);
    dmData.setValue("REQ_DATE", voInitValue["REQ_DATE"]);
    dmData.setValue("MSSAGE_ESNTAL_NO", voInitValue["MSSAGE_ESNTAL_NO"]);
    dmData.setValue("RCPTN_TRPR_NM_ENCPT", voInitValue["RCPTN_TRPR_NM_ENCPT"]);
    dmData.setValue("RCPTN_MBL_TELNO_ENCPT", voInitValue["RCPTN_MBL_TELNO_ENCPT"]);
    dmData.setValue("TRPR_NM_ENCPT", voInitValue["TRPR_NM_ENCPT"]);
    dmData.setValue("TRPR_REL_SE_CD", voInitValue["TRPR_REL_SE_CD"]);
    dmData.setValue("RSVT_SNDNG_YN", voInitValue["RSVT_SNDNG_YN"]);
    dmData.setValue("RSVT_CHRCTR_SNDNG_DT", voInitValue["RSVT_CHRCTR_SNDNG_DT"]);
    dmData.setValue("CALL_FROM", voInitValue["CALL_FROM"]);
    dmData.setValue("USER_NAME", voInitValue["USER_NAME"]);
    dmData.setValue("SNDNG_STTS_NM", voInitValue["SNDNG_STTS_NM"]);
    dmData.setValue("LMS_TXT", voInitValue["LMS_TXT"]);
    dmData.setValue("SMS_TXT", voInitValue["SMS_TXT"]);
    dmData.setValue("MSG_TYPE", voInitValue["MSG_TYPE"]);
    dmData.setValue("RSVT_CHRCTR_CN", voInitValue["RSVT_CHRCTR_CN"]);
    dmData.setValue("FRST_RGTR_ID", voInitValue["FRST_RGTR_ID"]);
    
    util.Control.redraw(app, ["grp5"]);
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}
