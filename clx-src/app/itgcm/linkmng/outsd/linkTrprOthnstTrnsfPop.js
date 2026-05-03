/************************************************
 * @파일명 : linkOutsdRcptPrcsInsertPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 17. 오후 6:15:30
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var linkType    = voInitValue["LINK_TYPE_SE_CD"];
    
    if(voInitValue){
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess){
                if(linkType == "06"){   // 교육부 연계
                    app.lookup("dmSrvcPvsnRcpt").setValue("RRQST_RCPT_UNT_TASKWK_SE_CD", "U03");
                    app.lookup("cmb1").enabled = false;
                    app.lookup("comSearchInput1").enabled = true;
                }
            }
        });
       
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var cmb1 = app.lookup("cmb1").value; // 단위업무구분코드
    var searchInput1 = dmSrvcPvsnRcpt.getValue("RRQST_RCPT_INST_NM"); // 기관
    if(ValueUtil.isNull(cmb1)){
         util.Msg.alert(app, "변경요청의뢰대상기관 단위업무를\n선택하시기 바랍니다.");
         return;
    }
    if(ValueUtil.isNull(searchInput1)){
         util.Msg.alert(app, "변경요청의뢰대상기관을\n선택하시기 바랍니다.");
         return;
    }
        
    app.getHost().returnValue = dmSrvcPvsnRcpt;
    app.close();        
    
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb11SelectionChange(e){
    var cmb1 = e.control;
    if(cmb1.value == ""){
        app.lookup("comSearchInput1").enabled = false;
    } else {
        app.lookup("comSearchInput1").enabled = true;
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 기관 조회";
    var width       = 940;
    var height      = 760;
    var voInitValue = "";
    var untCd = app.lookup("cmb1").value;
    var initValue = {"LINK_UNT_TASKWK_SE_CD" : untCd};
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            console.log("voReturnVal 의뢰기관조회", voReturnVal);
             //단위시스템
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", voReturnVal.getValue("INST_NO")); 
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NM", voReturnVal.getValue("INST_NM")); 
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_CD", voReturnVal.getValue("UNIT_CODE")); 
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_UNT_TASKWK_SE_NM", voReturnVal.getValue("UNIT_NM")); 
            
        }
        util.Control.redraw(app, "grpData");
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e){
    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "의뢰 담당자 조회";
    var width       = 1200;
    var height      = 760;
    var dmSrvcPvsnRcpt = app.lookup("dmSrvcPvsnRcpt");
    var voInitValue = "";
    var untCd = app.lookup("cmb1").value;
    var initValue = {"LINK_UNT_TASKWK_SE_CD" : untCd};
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NM", voReturnVal.getValue("INST_NM"));
            dmSrvcPvsnRcpt.setValue("RRQST_RCPT_INST_NO", voReturnVal.getValue("INST_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_NM", voReturnVal.getValue("FLNM"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_NO", voReturnVal.getValue("MEMBER_NO"));
            dmSrvcPvsnRcpt.setValue("RRQST_CLR_MBL_NO", voReturnVal.getValue("MBL_TELNO"));
        }
        util.Control.redraw(app, "grpData");
    }, initValue);
}
