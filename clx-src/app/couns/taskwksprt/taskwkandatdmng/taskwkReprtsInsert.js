/************************************************
 * @파일명 : taskwkReprtsInsert.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// Constants Define
var DATE_FORMAT_PATTERN = "YYYY-MM-DD";
var DATETIME_FORMAT_PATTERN = "YYYY-MM-DD HH:mm:ss";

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
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            var subSave = app.lookup("subSave");
            var resultYn = subSave.getMetadata("RESULT_OK");
            var commuteYn = subSave.getMetadata("COMMUTE_OK");
            var resultMsg = "";
//            if (resultYn == "N") {
//                resultMsg = subSave.getMetadata("RESULT_MSG");
//            } else {
//                resultMsg = "등록 되었습니다.";
//            }
            
            if (resultYn == "Y" && commuteYn == "N") {
                resultMsg = subSave.getMetadata("COMMUTE_MSG") + "\n" + "["+ subSave.getMetadata("RESULT_MSG") +"]";
            } else {
                resultMsg = subSave.getMetadata("RESULT_MSG");
                console.log("출근 처리 결과 ::: " + subSave.getMetadata("COMMUTE_MSG"));
            }
            
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                app.close();
            });
        }
    });
}

/**
 * 포멧팅 문자열을 반환한다.
 * 
 * @param {String} psValue  포멧팅 대상 문자열
 * 
 * @return {String} 포멧팅된 문자열
 */
function toFmtString(psValue) {
    if (psValue == undefined) return "";
    else if (arguments <= 1) return psValue;
    
    var formatted = psValue, i = 1;
    while (/%s/.test(formatted)) {
        formatted = formatted.replace("%s", arguments[i++]);
    }
    return formatted;
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    // 시간선택 콤보박스 초기화
    for (var i = 0; i <= 59; i++) {
        var currMin;
        if (i < 10) {
            currMin = "0" + i;
        } else {
            currMin = "" + i;
        }
        app.lookup("dsMinute").addRowData({ label: currMin, value: currMin });
    }
    
    var voInitValue = app.getHostProperty("initValue");
    console.log("voInitValue : ", voInitValue);
    
    // 앱 속성 설정 (부서코드)
    var userGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");     // 그룹권한구분코드
    var deptCd = util.Auth.getUserInfo(app, "DEPT_CD");                         // 부서코드
    
    // 상담관리자인 경우 목록화면에서 넘어온 부서코드 설정
    if (userGroupAuthrt == "340") {
        app.setAppProperty("deptCd", deptCd);    
    } else {
        app.setAppProperty("deptCd", voInitValue["DEPT_CD"]);
    }
    
    if(voInitValue.selectedRowData){
        var data = voInitValue.selectedRowData;
        
        app.lookup("dmParam").setValue("CNSLTNT_ID", data["CNSLTNT_ID"]);
        app.lookup("dmParam").setValue("WORK_YMD", data["WORK_YMD"]);
        
        util.Control.redraw(app, "grpSearch");
        
        //조회 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess) {
                var subOnload = app.lookup("subOnload");
                var resultYn = subOnload.getMetadata("RESULT_OK");
                var resultMsg = subOnload.getMetadata("RESULT_MSG");
                if (resultYn == "N") {
                    util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                        app.close();
                    });
                    return;
                }
                
                initFormData(app.lookup("dmReport"));   
            }
        });
    }
}

/**
 * Form 데이터 초기화
 * 
 * @param {cpr.data.DataMap} dataMap
 */
function initFormData(/* cpr.data.DataMap */ dataMap) {
    console.log("resultData : ", dataMap.getDatas());
    
    var deptCd = app.getAppProperty("deptCd");
    console.log("앱 속성 (deptCd) : ", deptCd);
    
    var grpCyberReprts = app.lookup("grpCyberReprts");
    var grpMobileReprts = app.lookup("grpMobileReprts");
    if (deptCd == "324") {    // 사이버상담
        grpCyberReprts.visible = true;
        grpMobileReprts.visible = false;
        
        app.lookup("comFormTitle4").title = "업무 보고서 등록 (사이버상담)";
    }else if (deptCd == "325") {  // 사이버아웃리치
        grpCyberReprts.visible = true;
        grpMobileReprts.visible = false;
        
        app.lookup("comFormTitle4").title = "업무 보고서 등록 (사이버아웃리치)";
    }else{  // 모바일상담
        grpCyberReprts.visible = false;
        grpMobileReprts.visible = true;
        
        app.lookup("comFormTitle").title = "업무 보고서 등록 (모바일상담)";
    }
    
    var chttEvlYn = dataMap.getValue("CHTT_EVL_YN");
    var ntardEvlYn = dataMap.getValue("NTABRD_EVL_YN");

    var grpNtabrdEvl = app.lookup("grpNtabrdEvl");
    if (ntardEvlYn == 'Y' ) grpNtabrdEvl.visible = true;
    else                       grpNtabrdEvl.visible = false;    

    var grpChttEvl = app.lookup("grpChttEvl");
    if (chttEvlYn == 'Y' ) grpChttEvl.visible = true;
    else                     grpChttEvl.visible = false;
    
    if (app.lookup("dsChatEvlInfo").getRowCount() == 0) {
        app.lookup("dsChatEvlInfo").addRow();
    }
    
    if (app.lookup("dsNtabrdEvlInfo").getRowCount() == 0) {
        app.lookup("dsNtabrdEvlInfo").addRow();
    }
    
    // 업무보고서 등록데이터 (공통) 복사
    app.lookup("dsCmmnReport").addRowData(dataMap.getDatas());
    
    // 업무유형부서코드 설정
    app.lookup("dsCmmnReport").setValue(0, "OGDP_DEPT_CD", deptCd);
    console.log("dsCmmnReport : ", app.lookup("dsCmmnReport").getRowDataRanged());
    
    // 업무보고서 등록데이터 (모바일상담) 초기화
    var dsMobileReport = app.lookup("dsMobileReport");
    if (dsMobileReport.getRowCount() == 0) {
        dsMobileReport.addRow();
        
        // 출근시간 설정
        dsMobileReport.setValue(0, "IN_WORK_YMD", dataMap.getValue("WORK_YMD"));
        
        var arrWorkTime = ValueUtil.split(dataMap.getValue("BGNG_HR"), ":");
        
        dsMobileReport.setValue(0, "IN_WORK_HH", arrWorkTime[0]);
        dsMobileReport.setValue(0, "IN_WORK_MM", arrWorkTime[1]);
        
        // 위기 및 연계건수 설정
        var crisisCount = ValueUtil.fixNumber(dataMap.getValue("CRISIS_NOCS"));
        var linkCount = ValueUtil.fixNumber(dataMap.getValue("LINK_NOCS"));
        
        dsMobileReport.setValue(0, "CRISIS_NOCS", crisisCount);
        dsMobileReport.setValue(0, "LINK_NOCS", linkCount);
        
        var crisisLinkCount = crisisCount + linkCount;
        dsMobileReport.setValue(0, "CRISIS_LINK_NOCS", crisisLinkCount);
        
        // 사후관리 설정
        dsMobileReport.setValue(0, "AFTFCT_MNG_NOCS", dataMap.getValue("AFTFCT_MNG_NOCS"));
        
        console.log("dsMobileReport : ", dsMobileReport.getRowDataRanged());
    }
    // 시간외근무신청내역 (모바일상담) 초기화
    if (app.lookup("dsOvtimeMobile").getRowCount() == 0) {
        app.lookup("dsOvtimeMobile").addRow();
    }
    
    util.Control.redraw(app, "grpData");
}

/*
 * "평가입력" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var param = {
        pop : 1
    }
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/dscsnEvlInputPopup", "채팅 평가", 850, 850, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
            console.log("return : ", returnValue );    
            console.log("return ds260 : ", returnValue.ds260 );    
            var ds260 = returnValue.ds260 ;
            
            // 채팅전반적적절성점수 설정
            app.lookup("dsChatEvlInfo").setValue(0, "CHTT_OVERAL_RELEVA_SCORE", returnValue.CHTT_OVERAL_RELEVA_SCORE);
            
            for(var i in ds260){
                var rec = ds260[i];
                console.log("i : ", i );    
                console.log("rec : ", rec );    
                if ( i == 0 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE1", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt1").text = rec.CHKLST_SCORE;
                }
                if ( i == 1 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE2", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt2").text = rec.CHKLST_SCORE;
                }
                if ( i == 2 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE3", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt3").text = rec.CHKLST_SCORE;
                }
                if ( i == 3 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE4", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt4").text = rec.CHKLST_SCORE;
                }
                if ( i == 4 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE5", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt5").text = rec.CHKLST_SCORE;
                }
                if ( i == 5 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE6", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt6").text = rec.CHKLST_SCORE;
                }
                if ( i == 6 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE7", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt7").text = rec.CHKLST_SCORE;
                }
                if ( i == 7 ) {
                    app.lookup("dsChatEvlInfo").setValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE8", rec.CHKLST_QUEST_SN);
                    app.lookup("optChtt8").text = rec.CHKLST_SCORE;
                }
            }
            console.log("dsChatEvlInfo: ", app.lookup("dsChatEvlInfo").getRowDataRanged());
        }
        
        util.Control.redraw(app, "grpData");
    }, param);
}

/*
 * "평가입력" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    var param = {
        pop : 2
    };
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdEvlInputPopup", "게시판 평가", 850, 850, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
            console.log("return ...................... ", returnValue );    
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
            console.log("return : ", returnValue );    
            console.log("return ds260 : ", returnValue.ds260 );    
            var ds260 = returnValue.ds260 ;
            
            // 게시판전반적적절성점수 설정
            app.lookup("dsNtabrdEvlInfo").setValue(0, "NTABRD_OVERAL_RELEVA_SCORE", returnValue.NTABRD_OVERAL_RELEVA_SCORE);
            
            for(var i in ds260){
                var rec = ds260[i];
                console.log("i : ", i );    
                console.log("rec : ", rec );    
                if ( i == 0 ) {
                    app.lookup("dsNtabrdEvlInfo").setValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE1", rec.CHKLST_QUEST_SN);
                    app.lookup("optBrd1").value = rec.CHKLST_SCORE;
                }
                if ( i == 1 ) {
                    app.lookup("dsNtabrdEvlInfo").setValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE2", rec.CHKLST_QUEST_SN);
                    app.lookup("optBrd2").value = rec.CHKLST_SCORE;
                }
                if ( i == 2 ) {
                    app.lookup("dsNtabrdEvlInfo").setValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE3", rec.CHKLST_QUEST_SN);
                    app.lookup("optBrd3").value = rec.CHKLST_SCORE;
                }
                if ( i == 3 ) {
                    app.lookup("dsNtabrdEvlInfo").setValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE4", rec.CHKLST_QUEST_SN);
                    app.lookup("optBrd4").value = rec.CHKLST_SCORE;
                }
                if ( i == 4 ) {
                    app.lookup("dsNtabrdEvlInfo").setValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE5", rec.CHKLST_QUEST_SN);
                    app.lookup("optBrd5").value = rec.CHKLST_SCORE;
                }
                if ( i == 5 ) {
                    app.lookup("dsNtabrdEvlInfo").setValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE6", rec.CHKLST_QUEST_SN);
                    app.lookup("optBrd6").value = rec.CHKLST_SCORE;
                }
                if ( i == 6 ) {
                    app.lookup("dsNtabrdEvlInfo").setValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE7", rec.CHKLST_QUEST_SN);
                    app.lookup("optBrd7").value = rec.CHKLST_SCORE;
                }
            }
            console.log("dsNtabrdEvlInfo: ", app.lookup("dsNtabrdEvlInfo").getRowDataRanged()); 
        }
 
        util.Control.redraw(app, "grpData");

    }, param);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2FileChange(e){
    var cmnsinglefileupload2 = e.control;
    
    var vaNewFile = cmnsinglefileupload2.getFileList();
    app.lookup("cmnimageviewer2").addViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload1FileChange(e){
    var cmnsinglefileupload1 = e.control;
    
    var vaNewFile = cmnsinglefileupload1.getFileList();
    app.lookup("cmnimageviewer1").addViewImage(vaNewFile);
}

/*
 * "채팅상담내역선택" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var dmReport = app.lookup("dmReport");
    var param = {
        "CNSLTNT_ID" : dmReport.getValue("CNSLTNT_ID"),
        "WORK_BGNG_DT" : dmReport.getValue("WORK_BGNG_DT"),
        //"WORK_BGNG_DT" : moment().format("YYYY0101"),
        "WORK_END_DT" : dmReport.getValue("WORK_END_DT"),
    };
    
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/chttDscsnHistbPopup", "채팅상담목록", 900, 500, function(e){
        var retVal = e.control.returnValue;
        if (retVal) {
            var dataSet = app.lookup("dsChatEvlInfo");
            console.log("onBtn2Click: ", retVal.getDatas());
            
            dataSet.setValue(0, "CHRO_NO", retVal.getValue("CHRO_NO"));
            
            console.log("onBtn2Click: ", app.lookup("dsChatEvlInfo").getRowDataRanged());
            
            util.Control.redraw(app, "grpData");    
        }
    }, param);

}

/*
 * "게시판상담내역선택" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    var dmReport = app.lookup("dmReport");
    var param = {
        "CNSLTNT_ID" : dmReport.getValue("CNSLTNT_ID"),
        "WORK_BGNG_DT" : dmReport.getValue("WORK_BGNG_DT"),
        //"WORK_BGNG_DT" : moment().format("YYYY0101"),
        "WORK_END_DT" : dmReport.getValue("WORK_END_DT"),
    };
    
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnHistbPopup", "게시판상담목록", 900, 500, function(e){
        var retVal = e.control.returnValue;
        if (retVal) {
            var dataSet = app.lookup("dsNtabrdEvlInfo");
            dataSet.setValue(0, "BBSCTT_TYPE_SE_CD", retVal.getValue("BBSCTT_TYPE_SE_CD"));
            dataSet.setValue(0, "BBSCTT_ESNTAL_NO", retVal.getValue("BBSCTT_ESNTAL_NO"));
            dataSet.setValue(0, "RETE_ESNTAL_NO", retVal.getValue("RETE_ESNTAL_NO"));
            
            util.Control.redraw(app, "grpData");    
        }
    }, param);

}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "업무보고서 등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // Validation Check
    var validate = checkValidation();
    if (validate.result == false) {
        util.Msg.alert(app, validate.message);
        return false;
    }
    
    var deptCd = app.getAppProperty("deptCd");
    
    var txtSelectedDate = "";
    if (deptCd == "324" || deptCd == "325") {    // 사이버상담
        txtSelectedDate = app.lookup("opt78").value;
    } else {  // 모바일상담
        txtSelectedDate = app.lookup("opt20").value;
        
        // 모바일상담 출근시간 데이터 설정
        var dsMobileReport = app.lookup("dsMobileReport");
        
        var inWorkYmd = dsMobileReport.getValue(0, "IN_WORK_YMD");
        var inWorkHh = dsMobileReport.getValue(0, "IN_WORK_HH");
        var inWorkMm = dsMobileReport.getValue(0, "IN_WORK_MM");
        
        var chttAtendbDt = toFmtString("%s %s:%s:00", inWorkYmd, inWorkHh, inWorkMm);
        console.log("chttAtendbDt: " + chttAtendbDt);
        
        app.lookup("dsCmmnReport").setValue(0, "CHTT_ATENDB_DT", chttAtendbDt);
        
        // 시간외근무신청 관련 데이터 설정
        var dsOvtimeMobile = app.lookup("dsOvtimeMobile");
        var overTimeYn = app.getAppProperty("overTimeYn");
        console.log("overTimeYn: " + overTimeYn);
        dsOvtimeMobile.setValue(0, "OVTIME_APLY_YN", overTimeYn);
        
        if (overTimeYn == "Y") {
            var inOvrTimeYmd = dsOvtimeMobile.getValue(0, "IN_OVRTIME_YMD");
            var inOvrTimeHh = dsOvtimeMobile.getValue(0, "IN_OVRTIME_HH");
            var inOvrTimeMm = dsOvtimeMobile.getValue(0, "IN_OVRTIME_MM");
            
            if (ValueUtil.fixNull(inOvrTimeYmd) != "") {
                 var overTimeWorkDt = toFmtString("%s %s:%s:00", inOvrTimeYmd, inOvrTimeHh, inOvrTimeMm);
                 console.log("overTimeWorkDt: " + overTimeWorkDt);
                 dsOvtimeMobile.setValue(0, "OVTIME_WORK_DT", overTimeWorkDt);
            } else {
                dsOvtimeMobile.setValue(0, "OVTIME_WORK_DT", "");
            }
        } else {
            dsOvtimeMobile.setValue(0, "OVTIME_WORK_DT", "");
        }
        
        console.log("dsOvtimeMobile : ", dsOvtimeMobile.getRowDataRanged());
    }
    
    // 등록데이터 (공통) 디버깅
    console.log("dsCmmnReport : ", app.lookup("dsCmmnReport").getRowDataRanged());
    
    var msg = txtSelectedDate + "\n해당 근무시간으로 업무 보고서를 등록 하시겠습니까?";
    
    util.Msg.confirm(app, msg, null, function() {
        if (deptCd == "326") {
            var vcFile = app.lookup('cmnsinglefileupload1');    // 시작시간첨부파일
            if (vcFile.isFileModified()) {
                vcFile.send(function() {
                    var vcFile2 = app.lookup('cmnsinglefileupload2');   // 종료시간첨부파일
                    if (vcFile2.isFileModified()) {
                        vcFile2.send(function() {
                            doSave();        
                        });
                    } else {
                        doSave();
                    }
                });
            } else {
                doSave();
            }
        } else {
            doSave();
        }
    });
}

/**
 * Validation 체크
 * 
 */
function checkValidation() {
    // validation object 초기화
    var retObj = {
        result: true,
        message: "정상적으로 처리되었습니다."
    };
    
    var dmReport = app.lookup('dmReport');
    
    var chttEvlYn = dmReport.getValue("CHTT_EVL_YN");
    var ntardEvlYn = dmReport.getValue("NTABRD_EVL_YN");
    
    // 채팅평가여부에 대한 체크 (근무배정표_인큐베이팅)
    if (chttEvlYn == "Y") {
        var dsChatEvlInfo = app.lookup("dsChatEvlInfo");
        // CHRO_NO : 채팅방번호
        var chroNoVal = dsChatEvlInfo.getValue(0, "CHRO_NO");
        
        // 채팅상담내역선택 체크
        if (ValueUtil.isNull(chroNoVal)) {
            retObj.result = false;
            retObj.message = "채팅내역을 선택해주세요.";
            return retObj;
        }
        
        // RVSN_CHTT_DSCSN_EVL_SCORE1 : 개정채팅상담평가점수1 (호소문제파악)
        // RVSN_CHTT_DSCSN_EVL_SCORE2 : 개정채팅상담평가점수2 (상담목표설정)
        // RVSN_CHTT_DSCSN_EVL_SCORE3 : 개정채팅상담평가점수3 (접촉유지)
        // RVSN_CHTT_DSCSN_EVL_SCORE4 : 개정채팅상담평가점수4 (설명력)
        // RVSN_CHTT_DSCSN_EVL_SCORE5 : 개정채팅상담평가점수5 (대안제시)
        // RVSN_CHTT_DSCSN_EVL_SCORE6 : 개정채팅상담평가점수6 (기관정보제공)
        // RVSN_CHTT_DSCSN_EVL_SCORE7 : 개정채팅상담평가점수7 (공감표현)
        // RVSN_CHTT_DSCSN_EVL_SCORE8 : 개정채팅상담평가점수8 (마무리)
        // CHTT_OVERAL_RELEVA_SCORE : 채팅전반적적절성점수 (전반적적절성)
        
        var chatDscsnEvlScore1Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE1");
        var chatDscsnEvlScore2Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE2");
        var chatDscsnEvlScore3Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE3");
        var chatDscsnEvlScore4Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE4");
        var chatDscsnEvlScore5Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE5");
        var chatDscsnEvlScore6Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE6");
        var chatDscsnEvlScore7Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE7");
        var chatDscsnEvlScore8Val = dsChatEvlInfo.getValue(0, "RVSN_CHTT_DSCSN_EVL_SCORE8");
        var chttOveralRelevaScoreVal = dsChatEvlInfo.getValue(0, "CHTT_OVERAL_RELEVA_SCORE");
        
        // 채팅상담 평가입력 체크
        if (ValueUtil.isNull(chatDscsnEvlScore1Val) || ValueUtil.isNull(chatDscsnEvlScore2Val)
                || ValueUtil.isNull(chatDscsnEvlScore3Val) || ValueUtil.isNull(chatDscsnEvlScore4Val)
                || ValueUtil.isNull(chatDscsnEvlScore5Val) || ValueUtil.isNull(chatDscsnEvlScore6Val)
                || ValueUtil.isNull(chatDscsnEvlScore7Val) || ValueUtil.isNull(chatDscsnEvlScore8Val)
                || ValueUtil.isNull(chttOveralRelevaScoreVal) 
        ) {
            retObj.result = false;
            retObj.message = "채팅상담 평가항목을 모두 입력해주세요!!";
            return retObj;
        }
    }
    
    // 게시판평가여부에 대한 체크 (근무배정표_인큐베이팅)
    if (ntardEvlYn == "Y") {
        var dsNtabrdEvlInfo = app.lookup("dsNtabrdEvlInfo");
        // BBSCTT_ESNTAL_NO : 게시글고유번호 / RETE_ESNTAL_NO : 답글고유번호
        var bbsCttEsntalNoVal = dsNtabrdEvlInfo.getValue(0, "BBSCTT_ESNTAL_NO");
        var reteEsntalNoVal = dsNtabrdEvlInfo.getValue(0, "RETE_ESNTAL_NO");
        
        // 게시판상담내역선택 체크
        if (ValueUtil.isNull(bbsCttEsntalNoVal)) {
            retObj.result = false;
            retObj.message = "게시판상담내역을 선택해주세요.";
            return retObj;
        }
        
        // RVSN_NTABRD_DSCSN_EVL_SCORE1 : 개정게시판상담평가점수1 (호소문제파악)
        // RVSN_NTABRD_DSCSN_EVL_SCORE2 : 개정게시판상담평가점수2 (목표설정)
        // RVSN_NTABRD_DSCSN_EVL_SCORE3 : 개정게시판상담평가점수3 (설명력)
        // RVSN_NTABRD_DSCSN_EVL_SCORE4 : 개정게시판상담평가점수4 (공감표현)
        // RVSN_NTABRD_DSCSN_EVL_SCORE5 : 개정게시판상담평가점수5 (대안제시)
        // RVSN_NTABRD_DSCSN_EVL_SCORE6 : 개정게시판상담평가점수6 (기관정보제공)
        // RVSN_NTABRD_DSCSN_EVL_SCORE7 : 개정게시판상담평가점수7 (마무리)
        // NTABRD_OVERAL_RELEVA_SCORE : 게시판전반적적절성점수 (전반적적절성)
        
        var ntardDscsnEvlScore1Val = dsNtabrdEvlInfo.getValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE1");
        var ntardDscsnEvlScore2Val = dsNtabrdEvlInfo.getValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE2");
        var ntardDscsnEvlScore3Val = dsNtabrdEvlInfo.getValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE3");
        var ntardDscsnEvlScore4Val = dsNtabrdEvlInfo.getValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE4");
        var ntardDscsnEvlScore5Val = dsNtabrdEvlInfo.getValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE5");
        var ntardDscsnEvlScore6Val = dsNtabrdEvlInfo.getValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE6");
        var ntardDscsnEvlScore7Val = dsNtabrdEvlInfo.getValue(0, "RVSN_NTABRD_DSCSN_EVL_SCORE7");
        var ntardOveralRelevaScoreVal = dsNtabrdEvlInfo.getValue(0, "NTABRD_OVERAL_RELEVA_SCORE");
        
        // 게시판상담 평가입력 체크
        if (ValueUtil.isNull(ntardDscsnEvlScore1Val) || ValueUtil.isNull(ntardDscsnEvlScore2Val)
                || ValueUtil.isNull(ntardDscsnEvlScore3Val) || ValueUtil.isNull(ntardDscsnEvlScore4Val)
                || ValueUtil.isNull(ntardDscsnEvlScore5Val) || ValueUtil.isNull(ntardDscsnEvlScore6Val)
                || ValueUtil.isNull(ntardDscsnEvlScore7Val) || ValueUtil.isNull(ntardOveralRelevaScoreVal)
        ) {
            retObj.result = false;
            retObj.message = "게시판상담 평가항목을 모두 입력해주세요!!";
            return retObj;
        }
    }
    
    return retObj;
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbxOvtimeMblaValueChange(e){
    var cbxOvtimeMbla = e.control;
    var grpLayout = app.lookup("grp21");
    
    if (cbxOvtimeMbla.value) {
        app.setAppProperty("overTimeYn", "Y");
        grpLayout.visible = true;
    }
    else{
        app.setAppProperty("overTimeYn", "N");
        grpLayout.visible = false;   
    }
}
