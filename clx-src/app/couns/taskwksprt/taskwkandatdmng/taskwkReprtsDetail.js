/************************************************
 * @파일명 : taskwkReprtsDetail
 * .js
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

var RowState = cpr.data.tabledata.RowState;
var ControlType = cpr.controls.ControlType;

var mbCnsltntAdmin = false;     // 상담관리자 여부
var msReprtsDtlType = "READ";   // 상세화면유형
var msSelectFrmId = "";         // 선택된 Form ID

// 지각/결근상태 설정
var workEtc = "";
var latenCnIpb = "";
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            setDetailInfo("READ");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    //if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var subSave = app.lookup("subSave");
            var resultYn = subSave.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subSave.getMetadata("RESULT_MSG");
            } else {
                resultMsg = "수정되었습니다.";
            }
            
            //doList("save");
            util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                app.close({type : "reload"});
            });
        }
    });
}

/**
 * 기타보고사항 Group ID 조회
 * 
 * @param {String} deptCd   부서코드
 */
function getEtcReportGroupId(deptCd) {
    // 기타보고사항 TextArea
    var _etcReportGroupId = "";
    
    if (deptCd == '324') { // 사이버상담
        _etcReportGroupId = app.lookup("grpCyberEtcReport").getLayout();
    } else if (deptCd == '325') { // 사이버아웃리치
        _etcReportGroupId = app.lookup("grpOutreachEtcReport").getLayout();
    } 
    
    return _etcReportGroupId;
}

/**
 * 기타보고사항 TextArea ID 조회
 * 
 * @param {String} deptCd   부서코드
 */
function getEtcCnTextAreaId(deptCd) {
    // 기타보고사항 TextArea
    var _etcDtlCnTextAreaId = "";
    
    if (deptCd == '324') { // 사이버상담
        _etcDtlCnTextAreaId = "cmnHtmlEditor1";
    } else if (deptCd == '325') { // 사이버아웃리치
        _etcDtlCnTextAreaId = "cmnHtmlEditor2";
    } else {    // 모바일상담
        _etcDtlCnTextAreaId = "cmnHtmlEditor4";
    }
    return _etcDtlCnTextAreaId;
}

/**
 * 상세정보 설정
 * 
 * @param {"READ" | "UPDATE"} psType CRUD Type
 */
function setDetailInfo(psType) {
    var dataSet = app.lookup("dsReportDtl");
    
    // INFO: 부서별로 업무 속성이 다름
    var deptCd = app.getAppProperty("deptCd");
    console.log("앱 속성 (deptCd) : ", deptCd);
    
    // 기타보고사항 Group
    var grpEtcReport = getEtcReportGroupId(deptCd);
    
    // 기타보고사항 TextArea
    var etcDtlCnTextArea = getEtcCnTextAreaId(deptCd);
    
    if (psType == "READ") {
        console.log("resultData : ", dataSet.getRowDataRanged());
        // 업무보고서 상세 (공통) 설정
        dataSet.copyToDataMap(app.lookup("dmCmmnReportDtl"), 0);
        console.log("dmCmmnReportDtl : ", app.lookup("dmCmmnReportDtl").getDatas());
        
        var tab1 = app.lookup("tab1");
        var grpCyberDtl = app.lookup("grpCyberDtl");
        var grpOutreachDtl = app.lookup("grpOutreachDtl");
        var grpMobileDtl = app.lookup("grpMobileDtl");
        
        // 탭 아이템 선언
        var tabItem;
        
        // 지각/결근 상태변수 선언
        var lateGrpIdx = -1;
        var lateGrp = "";
        var lateTimeOpt = "";
        
        // 시간외근무 변수 선언
        var ovtimeWorkOpt = "";
        var ovtimeWorkGrp = "";
        
        // 휴게시간 보고 변수 선언
        var breakTimeGrp = "";
        
        if (deptCd == '324') { // 사이버상담
            dataSet.copyToDataMap(app.lookup("dmViewCyberDscsn"), 0);
            console.log("dmViewCyberDscsn : ", app.lookup("dmViewCyberDscsn").getDatas());
            
            // 지각/결근 상태
            lateGrpIdx = 3;
            lateGrp = "grp20";
            lateTimeOpt = 'opt76';
            latenCnIpb = 'ipb1';
            
            // 시간외근무
            ovtimeWorkOpt = "opt39";
            ovtimeWorkGrp = "grp4";
            
            // 휴게시간 보고
            breakTimeGrp = "grpTime";
            
            // 기타보고사항 Row Visible 처리
            grpEtcReport.setRowVisible(0, false);
            grpEtcReport.setRowVisible(1, true);
        } else if (deptCd == '325') { // 사이버아웃리치
            dataSet.copyToDataMap(app.lookup("dmViewCyberOutRc"), 0);
            console.log("dmViewCyberOutRc : ", app.lookup("dmViewCyberOutRc").getDatas());
            
            // 지각/결근 상태
            lateGrpIdx = 3;
            lateGrp = "grp21";
            lateTimeOpt = 'opt81';
            latenCnIpb = 'ipb2';
            
            // 시간외근무
            ovtimeWorkOpt = "opt61";
            ovtimeWorkGrp = "grp12";
            
            // 휴게시간 보고
            breakTimeGrp = "grpTime2";
            
            // 기타보고사항 Row Visible 처리
            grpEtcReport.setRowVisible(0, false);
            grpEtcReport.setRowVisible(1, true);
        } else { // 모바일상담
            dataSet.copyToDataMap(app.lookup("dmViewMblaDscsn"), 0);
            console.log("dmViewMblaDscsn : ", app.lookup("dmViewMblaDscsn").getDatas());
            
            // 지각/결근 상태
            lateGrpIdx = 4;
            lateGrp = "grp23";
            lateTimeOpt = 'opt86';
            latenCnIpb = 'ipb3';
            
            // 시간외근무
            ovtimeWorkOpt = "opt93";
            ovtimeWorkGrp = "grp19";
            
            var ovtimeAplyYn = app.lookup("dsMobileEditDtl").getValue(0, "OVTIME_APLY_YN");
            if (ovtimeAplyYn == "Y") {
                util.Control.setVisible(app, true, "grp36");
            } else {
                util.Control.setVisible(app, false, "grp36");    
            }
            
            // 모바일상담 보기모드 설정
            util.Control.setVisible(app, true, "grpContents3");
            util.Control.setVisible(app, false, "grpMobileReprts");
            
            app.lookup("cmnsinglefileupload4").getFiles();
            app.lookup("cmnsinglefileupload5").getFiles();
        }
        
        // 탭 영역 설정
//        tab1.setSelectedTabItem(tabItem);
        
        // 지각/결근상태 설정
        var latenTime = dataSet.getValue(0, "LATEN_TIME");
        if (!ValueUtil.isNull(latenTime)) {
            if (ValueUtil.fixNumber(latenTime) > 0) {
                workEtc = latenTime + "분 (지각)";
            }
        } else {
            workEtc = "결근";
        }
        console.log("지각/결근상태: " + workEtc);
        
        if (workEtc != "") {
            app.lookup(lateTimeOpt).value = workEtc;
            
            if (workEtc.indexOf("지각") > 0) {
                app.lookup(lateGrp).getLayout().setColumnVisible(1, true);
                app.lookup(lateGrp).getLayout().setRowVisible(1, true);
                util.Control.setReadOnly(app, true, latenCnIpb);
            } else {
                app.lookup(lateGrp).getLayout().setColumnVisible(1, false);
                app.lookup(lateGrp).getLayout().setRowVisible(1, false);
            }
            
            app.lookup(msSelectFrmId).getLayout().setRowVisible(lateGrpIdx, true);  // 지각/결근상태 표시
            
        } else {
            app.lookup(msSelectFrmId).getLayout().setRowVisible(lateGrpIdx, false);  // 지각/결근상태 미표시
        }
        
        // 시간외근무 설정
        var ovrTimeWorkTime = dataSet.getValue(0, "OVTIME_WORK_TIME");
        console.log("deptCd=" + deptCd + ", ovrTimeWorkTime=" + ovrTimeWorkTime);
        
        if (ValueUtil.fixNumber(ovrTimeWorkTime) > 0) {
            app.lookup(ovtimeWorkOpt).value = ovrTimeWorkTime;
            app.lookup(ovtimeWorkGrp).getLayout().setRowVisible(0, true);
        } else {
            app.lookup(ovtimeWorkGrp).getLayout().setRowVisible(0, false);
        }
        
        // 휴게시간 보고 설정
        if (breakTimeGrp != "") {
            app.lookup(breakTimeGrp).removeAllChildren();
            
            var restTotal = 0;
            var rowCount = app.lookup("dsBreakTime").getRowCount();
            if (rowCount > 0) {
                app.lookup("dsBreakTime").getRowDataRanged().forEach(function(row) {
                
                    var vcOpt = new cpr.controls.Output();
                    vcOpt.value = row["START_BREAK_TIME"] + "  ~  " + row["END_BREAK_TIME"] + "( " + row["TERM_BREAK_TIME"] + "분 )";
                    
                    var nTmpRestTotal = ValueUtil.fixNumber(row["TOTAL_BREAK_TIME"]);
                    if (restTotal < nTmpRestTotal) {
                        restTotal = nTmpRestTotal;
                    }
                    app.lookup(breakTimeGrp).addChild(vcOpt, {
                        "width": "100px",
                        "height": "25px"
                    });        
                });   
            }
            console.log("=== 휴게시간 보고 총 " + restTotal + "분");
            var optTotalTime = new cpr.controls.Output();
            optTotalTime.value = "총 " + restTotal + "분";
            
            app.lookup(breakTimeGrp).addChild(optTotalTime, {
                "width": "100px",
                "height": "25px",
            });
        }
        
        var rbftrSeCd = dataSet.getValue(0, "RVSN_BRFTR_SE_CD");
        console.log("개정전후구분코드: ", rbftrSeCd);
        
        // 채팅상담 및 게시판상담 평가내역 설정
        var chroNo = dataSet.getValue(0, "CHRO_NO");
        var bbscttEsntalNo = dataSet.getValue(0, "BBSCTT_ESNTAL_NO");
        
        if (rbftrSeCd == "1") {
            // 개정전 : 기존 채팅상담 평가내역 및 게시판상담 평가내역 표시
            app.lookup("grpBfeChttEvl").visible = true;     // 채팅상담 평가내역 (구)
            app.lookup("grpBfeNtabrdEvl").visible = true;   // 게시판상담 평가내역 (구)
            
            app.lookup("grp28").getLayout().setRowVisible(1, !ValueUtil.isNull(chroNo));
            app.lookup("grp30").getLayout().setRowVisible(1, !ValueUtil.isNull(bbscttEsntalNo));
            
            setBeforeEvl(dataSet);
        } else {
            // 개정후 : 기존 채팅상담 평가내역 및 게시판상담 평가내역 미표시
            app.lookup("grpBfeChttEvl").visible = false;     // 채팅상담 평가내역 (구)
            app.lookup("grpBfeNtabrdEvl").visible = false;   // 게시판상담 평가내역 (구)
            
            app.lookup("grp24").getLayout().setRowVisible(1, !ValueUtil.isNull(chroNo));
            app.lookup("grp26").getLayout().setRowVisible(1, !ValueUtil.isNull(bbscttEsntalNo));
            
            setRvsnEvl(dataSet);
        }
        
        // 2022.10.28 [jcmyeong] : 채팅상담 평가내역 및 게시판상담 평가내역 표시설정 
        var chttEvlYn = dataSet.getValue(0, "CHTT_EVL_YN");
        if (chttEvlYn == 'Y' && !ValueUtil.isNull(chroNo)) {
//            if (deptCd == '324') {
//                app.lookup(msSelectFrmId).getLayout().setRowVisible(6, true);  // 채팅상담 건수 표시
//            } else if (deptCd == '325') {
//                app.lookup(msSelectFrmId).getLayout().setRowVisible(5, true);  // 채팅상담 건수 표시
//            }
            app.lookup("grpChttEvl").visible = true;    // 채팅상담 평가내역 표시
        } else {
//            if (deptCd == '324') {
//                app.lookup(msSelectFrmId).getLayout().setRowVisible(6, false);  // 채팅상담 건수 미표시
//            } else if (deptCd == '325') {
//                app.lookup(msSelectFrmId).getLayout().setRowVisible(5, false);  // 채팅상담 건수 미표시
//            }
            app.lookup("grpChttEvl").visible = false;   // 채팅상담 평가내역 미표시
        }
        
        var ntabrdEvlYn = dataSet.getValue(0, "NTABRD_EVL_YN");
        if (ntabrdEvlYn == 'Y' && !ValueUtil.isNull(bbscttEsntalNo)) {
//            if (deptCd == '324') {
//                app.lookup("grpFormCyberDscsn").getLayout().setRowVisible(4, true);  // 게시판 상담 건수 표시    
//            }
            app.lookup("grpNtabrdEvl").visible = true;  // 게시판상담 평가내역 표시
        } else {
//            if (deptCd == '324') {
//                app.lookup("grpFormCyberDscsn").getLayout().setRowVisible(4, false);  // 게시판 상담 건수 미표시    
//            }
            app.lookup("grpNtabrdEvl").visible = false; // 게시판상담 평가내역 미표시
        }
        
        // 로그인한 사용자가 본인인 경우만 업무보고서 수정 및 삭제할 수 있다.
        var cnsltntId = dataSet.getValue(0, "CNSLTNT_ID");
        var userId   = util.Auth.getUserInfo(app, "USER_ID"); // 로그인 사용자ID
        if (cnsltntId == userId) {
            util.Control.setVisible(app, true, ["btnModify", "btnDelete"]);
        } else {
            util.Control.setVisible(app, false, ["btnModify", "btnDelete"]);
        }
        
        // 하단버튼 설정
        util.Control.setVisible(app, true, ["btnModify", "btnDelete"]);
        util.Control.setVisible(app, false, ["btnSave", "btnCancel"]);
        
        msReprtsDtlType = "READ";
    } else {
        
        //렌더링 완료 후 동작(에디터 load 이후)
        cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
            app.lookup(etcDtlCnTextArea).setValue(app.lookup("dmCmmnReportDtl").getValue("ETC_DTL_CN"));
        });
        
        app.lookup(etcDtlCnTextArea).focus();
        
        // 모바일상담 수정모드 설정
        if (deptCd == '326') {
            util.Control.setVisible(app, false, "grpContents3");
            util.Control.setVisible(app, true, "grpMobileReprts");
            
            var ovtimeAplyYn = app.lookup("dsMobileEditDtl").getValue(0, "OVTIME_APLY_YN");
            if (ovtimeAplyYn == "Y") {
                util.Control.setVisible(app, true, "grp36");
            } else {
                util.Control.setVisible(app, false, "grp36");    
            }
        } else {
            
            // 기타보고사항 Row Visible 처리
            grpEtcReport.setRowVisible(0, true);
            grpEtcReport.setRowVisible(1, false);
            
        }
        
        // 지각&결근 상태 수정모드 설정
        if (workEtc.indexOf("지각") > 0) {
            util.Control.setReadOnly(app, false, latenCnIpb);
        }
        
        // 하단버튼 설정
        util.Control.setVisible(app, true, ["btnSave", "btnCancel"]);
        util.Control.setVisible(app, false, ["btnModify", "btnDelete"]);
        
        msReprtsDtlType = "UPDATE";
    }
    
    util.Control.redraw(app, "grpData");
}

/**
 * 기존 (AS-IS) 평가내역 설정
 * 
 * @param {cpr.data.DataSet} dataSet    데이터셋
 */
function setBeforeEvl(/* cpr.data.DataSet */ dataSet) {
    var grpBfeChttEvl = app.lookup("grpBfeChttEvl");        // 채팅상담 평가내역
    var grpBfeNtabrdEvl = app.lookup("grpBfeNtabrdEvl");    // 게시판상담 평가내역
    
    // 이전 채팅&게시판 평가내역 설정
    dataSet.copyToDataMap(app.lookup("dmBeforeEvlArea"), 0);
    console.log("dmBeforeEvlArea : ", app.lookup("dmBeforeEvlArea").getDatas());
}

/**
 * 개정된 평가내역 설정
 * 
 * @param {cpr.data.DataSet} dataSet    데이터셋
 */
function setRvsnEvl(/* cpr.data.DataSet */ dataSet) {
   
    var sumScore = 0;
    // 채팅상담 평가내역 설정
    var chttEvlYn = dataSet.getValue(0, "CHTT_EVL_YN");
    if (chttEvlYn == "Y") {
        var dmViewChatEvlArea = app.lookup("dmViewChatEvlArea");
        var chatEvlchkListQuests = app.lookup("dsChatEvlChkListQuest").getRowDataRanged();
        //console.log("chatEvlchkListQuests : ", chatEvlchkListQuests);
        for (idx in chatEvlchkListQuests) {
            var item = chatEvlchkListQuests[idx];
            var rowNum = item["ROW_NUM"];
            
            sumScore += Number(item["CHKLST_SCORE"]);
            
            var columnName = "CHKLIST_QUEST" + rowNum + "_SCORE";
            dmViewChatEvlArea.setValue(columnName, item["CHKLST_SCORE"]);
            
            columnName = "CHKLIST_QUEST" + rowNum + "_CN";
            dmViewChatEvlArea.setValue(columnName, item["CHKLST_CN"]);
        }
        sumScore += Number(dataSet.getValue(0, "CHTT_OVERAL_RELEVA_SCORE"));
        
        dmViewChatEvlArea.setValue("SUM_CHKLST_SCORE", sumScore);
        dmViewChatEvlArea.setValue("CHTT_OVERAL_RELEVA_SCORE", dataSet.getValue(0, "CHTT_OVERAL_RELEVA_SCORE"));
        dmViewChatEvlArea.setValue("CHTT_DSCSN_EVL_THTS_PLAN_CN", dataSet.getValue(0, "CHTT_DSCSN_EVL_THTS_PLAN_CN"));
        
        console.log("dmViewChatEvlArea : ", dmViewChatEvlArea.getDatas());
    }
    
    // 게시판상담 평가내역 설정
    var ntabrdEvlYn = dataSet.getValue(0, "NTABRD_EVL_YN");
    if (ntabrdEvlYn == "Y") {
        sumScore = 0;
        
        var dmViewNtabrdEvlArea = app.lookup("dmViewNtabrdEvlArea");
        var ntabrdchkListQuests = app.lookup("dsNtabrdEvlChkListQuest").getRowDataRanged();
        //console.log("ntabrdchkListQuests : ", ntabrdchkListQuests);
        for (idx in ntabrdchkListQuests) {
            var item = ntabrdchkListQuests[idx];
            var rowNum = item["ROW_NUM"];
            
            sumScore += Number(item["CHKLST_SCORE"]);
            
            var columnName = "CHKLIST_QUEST" + rowNum + "_SCORE";
            dmViewNtabrdEvlArea.setValue(columnName, item["CHKLST_SCORE"]);
            
            columnName = "CHKLIST_QUEST" + rowNum + "_CN";
            dmViewNtabrdEvlArea.setValue(columnName, item["CHKLST_CN"]);
        }
        sumScore += Number(dataSet.getValue(0, "NTABRD_OVERAL_RELEVA_SCORE"));
        
        dmViewNtabrdEvlArea.setValue("SUM_CHKLST_SCORE", sumScore);
        dmViewNtabrdEvlArea.setValue("NTABRD_OVERAL_RELEVA_SCORE", dataSet.getValue(0, "NTABRD_OVERAL_RELEVA_SCORE"));
        dmViewNtabrdEvlArea.setValue("NTABRD_DSCSN_EVL_THTS_PLAN_CN", dataSet.getValue(0, "NTABRD_DSCSN_EVL_THTS_PLAN_CN"));
        
        console.log("dmViewNtabrdEvlArea : ", dmViewNtabrdEvlArea.getDatas());
    }
}

/**
 * 채팅상담 평가내역 > 채팅내역보기 팝업 호출
 * 
 * @param {cpr.data.DataSet} dataSet    데이터셋
 */
function showChttDscsnHistbInqPopup(/* cpr.data.DataSet */ dataSet) {
    var voRowData = dataSet.getRow(0);
    var param = {
        "CHRO_NO" : voRowData.getValue("CHRO_NO"),
        "WORK_YMD" : voRowData.getValue("WORK_YMD").replace(/-/g, ""),  // 구분자 제거
    };
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/chttDscsnHistbInqPopup", "채팅내역조회", 800, 600, function(){

    }, param);
}

/**
 * 게시판상담 평가내역 > 게시글보기 팝업 호출
 * 
 * @param {cpr.data.DataSet} dataSet    데이터셋
 */
function showNtabrdDscsnHistbInqPopup(/* cpr.data.DataSet */ dataSet) {
    var voRowData = dataSet.getRow(0);
    var param = {
        "BBSCTT_TYPE_SE_CD" : voRowData.getValue("BBSCTT_TYPE_SE_CD"),
        "BBSCTT_ESNTAL_NO" : voRowData.getValue("BBSCTT_ESNTAL_NO"),
        "RETE_ESNTAL_NO" : voRowData.getValue("RETE_ESNTAL_NO"),
    };
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdHistbInqPopup", "게시판내역조회", 800, 600, function(){
        
    }, param);
}

/**
 * 채팅상담건수 > 채팅상담목록 팝업 호출
 * 
 * @param {cpr.data.DataSet} dataSet    데이터셋
 */
function showChttDscsnListPopup(/* cpr.data.DataSet */ dataSet) {
    var voRowData = dataSet.getRow(0);
    var param = {
        "INDEX_SN" : voRowData.getValue("TASKWK_REPRTS_INDEX_SN"),
        "CNSLTNT_ID" : voRowData.getValue("CNSLTNT_ID"),
        "WORK_YMD" : voRowData.getValue("WORK_YMD").replace(/-/g, ""),  // 구분자 제거
    };
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/chttDscsnListPopup", "채팅상담", 600, 400, function(){
        
    }, param);
}

/**
 * 게시판 상담건수 > 게시판상담목록 팝업 호출
 * 
 * @param {String} type     게시판유형값   
 * @param {String} title    팝업 제목
 * @param {cpr.data.DataSet} dataSet    데이터셋
 */
function showNtabrdDscsnListPopup(type, title, /* cpr.data.DataSet */ dataSet) {
    var voRowData = dataSet.getRow(0);
    var param = {
        "INDEX_SN" : voRowData.getValue("TASKWK_REPRTS_INDEX_SN"),
        "CNSLTNT_ID" : voRowData.getValue("CNSLTNT_ID"),
        "WORK_YMD" : voRowData.getValue("WORK_YMD").replace(/-/g, ""),  // 구분자 제거
        "NTABRD_TYPE_VALUE" : type,
    };
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnListPopup", title, 600, 400, function(){
    
    }, param);
}

/**
 * 사이버아웃리치 상담건수 > 아웃리치상담목록 팝업 호출
 * 
 * @param {String} method      상담방법 (아웃리치상담방법구분코드 값)
 * @param {String} title       팝업 제목
 * @param {cpr.data.DataSet} dataSet     데이터셋
 */
function showOutreachListPopup(method, title, /* cpr.data.DataSet */ dataSet) {
    var voRowData = dataSet.getRow(0);
    var param = {
        "INDEX_SN" : voRowData.getValue("TASKWK_REPRTS_INDEX_SN"),
        "CNSLTNT_ID" : voRowData.getValue("CNSLTNT_ID"),
        "WORK_YMD" : voRowData.getValue("WORK_YMD").replace(/-/g, ""),  // 구분자 제거
        "OUTRC_DSCSN_MTHD_SE_CD" : method,
    };
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/outreachListPopup", title, 600, 400, function(){
        
    }, param);
}

/**
 * 시간외 근무신청 팝업 호출 (사이버상담, 사이버아웃리치)
 * 
 * @param {cpr.data.DataSet} dataSet     데이터셋
 */
function showOvtimeAplyHistbPopup(/* cpr.data.DataSet */ dataSet) {
    // 시간외근무신청 
    var ovtimeWorkOpt = "";
    
    // 앱 속성 조회 (부서코드)
    var deptCd = app.getAppProperty("deptCd");
    if (deptCd = "324") {
        ovtimeWorkOpt = "opt39";
    } else if (deptCd = "325") {
        ovtimeWorkOpt = "opt61";
    }
    
    var voRowData = dataSet.getRow(0);
    var param = {
        "INDEX_SN" : voRowData.getValue("TASKWK_REPRTS_INDEX_SN"),
        "CNSLTNT_ID" : voRowData.getValue("CNSLTNT_ID"),
        "WORK_YMD" : voRowData.getValue("WORK_YMD").replace(/-/g, ""),  // 구분자 제거
    }
    
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ovtimeAplyHistb", "시간외 근무 신청", 650, 320, function(e){
        
        var retVal = e.control.returnValue;
        console.log("retVal : ", retVal);
        
        if (retVal) {
            app.lookup(ovtimeWorkOpt).value = retVal.getValue("OVRTIME_WORK_HR");
        }
        
    }, param);
}

/**
 * Form 컨트롤 ID 조회
 * 
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {String} psGrpId 그룹 ID
 * @param {cpr.controls.ControlType} psType
 */
function getFrmControlId(app, paGrpId, psType) {
    /** @type cpr.controls.Container */
    var _container = app.lookup(paGrpId);
    if (_container == undefined || !(typeof cpr.controls.Container)) {
        throw new Error("Unknown Control Type!");
    }
    
    var ctrlIdx = _container.getChildren().findIndex(function(element, index, arr){
    	return element.type == psType;
    });
    
    var ctrlObj = {
        id : app.lookup(paGrpId).getChildren()[ctrlIdx].id,
        type : app.lookup(paGrpId).getChildren()[ctrlIdx].type,
    };
    console.log(ctrlObj);
    
    return ctrlObj.id;
}

/**
 * 변경사항을 체크합니다.
 * @return {Boolean} 변경유무
 */
function _isModified() {
    
    var dmCmmnReportDtl = app.lookup("dmCmmnReportDtl");
    var dsReportDtl = app.lookup("dsReportDtl");
    var dsMobileEditDtl = app.lookup("dsMobileEditDtl");
    
    var vsContent = dmCmmnReportDtl.getValue("ETC_DTL_CN")
    var vsBeforeCont = dsReportDtl.getValue(0, "ETC_DTL_CN");
    
    var isModified = false;
    
    if (vsContent != vsBeforeCont) {
        isModified = true;
    } else if (dsMobileEditDtl.isModified()) {
        isModified = true;
    }
    
    return isModified;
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
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e) {
    var voInitValue = app.getHostProperty("initValue");
    console.log("voInitValue : ", voInitValue);
    
    // 2022-12-13 (Myeong.Jae.Cheol) : 모니터링 보고서 상세 진입 추가
    var viewType = "";
    if (voInitValue.reqViewType) {
        viewType = voInitValue.reqViewType;
    }
    
    if (viewType == "mntrgReprtDetail") {
        // 모니터링 보고서 상세 (관리자)
        var data = voInitValue.selectedRowData;
        app.setAppProperty("deptCd", data["OGDP_DEPT_CD"]);
        this.mbCnsltntAdmin = true;
    } else {
        // 업무보고서 목록
        
        // 앱 속성 설정 (부서코드)
        var userGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");     // 그룹권한구분코드
        var deptCd = util.Auth.getUserInfo(app, "DEPT_CD");                         // 부서코드
        
        // 상담관리자인 경우 목록화면에서 넘어온 부서코드 설정
        if (userGroupAuthrt == "340") {
            app.setAppProperty("deptCd", deptCd);
            this.mbCnsltntAdmin = false;
        } else {
            app.setAppProperty("deptCd", voInitValue["DEPT_CD"]);
            this.mbCnsltntAdmin = true;
        }
        
    }
    
    console.log("mbCnsltntAdmin : " + this.mbCnsltntAdmin);
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e) {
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
    var deptCd = app.getAppProperty("deptCd");
    
    var tab1 = app.lookup("tab1");
    var tabItem = "";
    
    if (deptCd == "324") {  
        // 사이버상담
        msSelectFrmId = getFrmControlId(app, "grpContents", ControlType.CONTAINER);
        
        tab1.tabIndex = 0;
        tabItem = tab1.getTabItemByID(1);
        
        tab1.getTabItemByID(2).visible = false;
        tab1.getTabItemByID(3).visible = false;
    } else if (deptCd == "325") {
        // 사이버아웃리치
        msSelectFrmId = getFrmControlId(app, "grpContents2", ControlType.CONTAINER);
        
        tab1.tabIndex = 1;
        tabItem = tab1.getTabItemByID(2);
        
        tab1.getTabItemByID(1).visible = false;
        tab1.getTabItemByID(3).visible = false;
    } else {
        // 모바일상담
        msSelectFrmId = getFrmControlId(app, "grpContents3", ControlType.CONTAINER);
        
        tab1.tabIndex = 2;
        tabItem = tab1.getTabItemByID(3);
        
        tab1.getTabItemByID(1).visible = false;
        tab1.getTabItemByID(2).visible = false;        
    }
    
    // 탭 영역 설정
    tab1.setSelectedTabItem(tabItem);
    tab1.visible = true;
    util.Control.redraw(app, "tab1");
    
    if(voInitValue.selectedRowData){
        var data = voInitValue.selectedRowData;
        
        app.lookup("dmSearch").setValue("TASKWK_REPRTS_INDEX_SN", data["TASKWK_REPRTS_INDEX_SN"]);
        app.lookup("dmSearch").setValue("DEPT_CD", deptCd);
        
        // 게시판상담건수 > 다음게시판 건수 hide
        app.lookup("grp2").getLayout().setRowVisible(1, false);

        doList();
        
    }
    
    //app.lookup("grpTime").removeAllChildren(true);
}


/*
 * "게시글보기" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    showNtabrdDscsnHistbInqPopup(app.lookup("dsReportDtl"));
}

/*
 * "채팅내역보기" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
    showChttDscsnHistbInqPopup(app.lookup("dsReportDtl"));
}

/*
 * 아웃풋(OptSec)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptSecClick(e){
    var optSec = e.control;
    console.log("===비밀상담 건수: ", optSec.value);
    
//    if (ValueUtil.isNumber(optSec.value)) {
//        var cnt = parseInt(optSec.value);
//        if (cnt > 0) {
//            var param = {};
//            util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnListPopup", "비밀상담", 600, 400, function(){
//            
//            }, param);
//        } else {
//            util.Msg.alert(app, "등록된 비밀상담이 없습니다.");
//        }
//    }
    
    showNtabrdDscsnListPopup("board_sec", "비밀상담", app.lookup("dsReportDtl"));
}

/*
 * 아웃풋(optDaum)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptDaumClick(e){
    var optDaum = e.control;
    
    console.log("===다음게시판 건수: ", optDaum.value);
    
//    if (ValueUtil.isNumber(optDaum.value)) {
//        var cnt = parseInt(optDaum.value);
//        if (cnt > 0) {
//            var param = {};
//    
//            util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnListPopup", "다음상담", 600, 400, function(){
//                
//            }, param);
//        } else {
//            util.Msg.alert(app, "등록된 다음게시판이 없습니다.");
//        }
//    }
    
    showNtabrdDscsnListPopup("board_link_daum", "다음상담", app.lookup("dsReportDtl"));
}

/*
 * 아웃풋(optNaver)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptNaverClick(e){
    var optNaver = e.control;
    
    console.log("===네이버게시판 건수: ", optNaver.value);
    
//    if (ValueUtil.isNumber(optNaver.value)) {
//        var cnt = parseInt(optNaver.value);
//        if (cnt > 0) {
//            var param = {};
//    
//            util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnListPopup", "네이버상담", 600, 400, function(){
//                
//            });
//        } else {
//            util.Msg.alert(app, "등록된 네이버게시판이 없습니다.");
//        }
//    }
    
    showNtabrdDscsnListPopup("board_link_naver", "네이버상담", app.lookup("dsReportDtl"));
}

/*
 * 아웃풋(optCmnt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptCmntClick(e){
    var optCmnt = e.control;
    
    console.log("===댓글게시판 건수: ", optCmnt.value);
    
//    if (ValueUtil.isNumber(optCmnt.value)) {
//        var cnt = parseInt(optCmnt.value);
//        if (cnt > 0) {
//            var param = {};
//    
//            util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnListPopup", "댓글상담", 600, 400, function(){
//                
//            }); 
//        } else {
//            util.Msg.alert(app, "등록된 댓글게시판이 없습니다.");
//        }
//    }
    
    showNtabrdDscsnListPopup("board_coun", "댓글상담", app.lookup("dsReportDtl"));
}

/*
 * 아웃풋(optSolCmnt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptSolCmntClick(e){
    var optSolCmnt = e.control;
    
    console.log("===솔로봇댓글 건수: ", optSolCmnt.value);
    
//    if (ValueUtil.isNumber(optSolCmnt.value)) {
//        var cnt = parseInt(optSolCmnt.value);
//        if (cnt > 0) {
//            var param = {};
//            
//            util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnListPopup", "솔로봇댓글상담", 600, 400, function(){
//                
//            });             
//        } else {
//            util.Msg.alert(app, "등록된 솔로봇댓글이 없습니다.");
//        }
//    }
    
    showNtabrdDscsnListPopup("board_solrobot_cmnt", "솔로봇댓글상담", app.lookup("dsReportDtl"));
}

/*
 * 아웃풋(optSolNtabrd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptSolNtabrdClick(e){
    var optSolNtabrd = e.control;
    
    console.log("===솔로봇게시판 건수: ", optSolNtabrd.value);
    
//    if (ValueUtil.isNumber(optSolNtabrd.value)) {
//        var cnt = parseInt(optSolNtabrd.value);
//        if (cnt > 0) {
//            var param = {};
//            
//            util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ntabrdDscsnListPopup", "솔로봇게시판상담", 600, 400, function(){
//            });
//        } else {
//            util.Msg.alert(app, "등록된 솔로봇게시판이 없습니다.");
//        }
//    }
    
    showNtabrdDscsnListPopup("board_solrobot", "솔로봇게시판상담", app.lookup("dsReportDtl"));
}

/*
 * 아웃풋(optChtt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptChttClick(e){
    var optChtt = e.control;
    
    console.log("===채팅상담 건수: ", optChtt.value);
    
//    if (ValueUtil.isNumber(optChtt.value)) {
//        var cnt = parseInt(optChtt.value);
//        if (cnt > 0) {
//            var param = {};
//    
//            util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/chttDscsnListPopup", "채팅상담", 600, 400, function(){
//                
//            });
//        } else {
//            util.Msg.alert(app, "등록된 채팅상담이 없습니다.");
//        }
//    }
    showChttDscsnListPopup(app.lookup("dsReportDtl"));
}

/*
 * "1건" 아웃풋(optMsngr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptMsngrClick(e){
    var optMsngr = e.control;
    
    showOutreachListPopup("1", "메신저상담", app.lookup("dsReportDtl"));
}

/*
 * "0건" 아웃풋(optOutCmnt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptOutCmntClick(e){
    var optOutCmnt = e.control;
    
    showOutreachListPopup("7", "댓글상담", app.lookup("dsReportDtl"));
}

/*
 * "0건" 아웃풋(optPr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptPrClick(e){
    var optPr = e.control;
    
    showOutreachListPopup("6", "홍보상담", app.lookup("dsReportDtl"));
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var deptCd = app.getAppProperty("deptCd");
    
    var dmCmmnReportDtl = app.lookup("dmCmmnReportDtl");
    var dsReportDtl = app.lookup("dsReportDtl");
    var dsMobileEditDtl = app.lookup("dsMobileEditDtl");
    
    function fn_update_submit() {
        
        /** vcFileUpload1 (시작시간첨부파일) 전송후 콜백 */
        function fn_fileUpload1Callback() {
            var vcFileUpload2 = app.lookup('cmnsinglefileupload5');   // 종료시간첨부파일
            if (vcFileUpload2.isFileModified()) {
                vcFileUpload2.send(doSave);
            } else {
                doSave();
            }
        }
        
        // 시간이외근무신청 시 입증서류 첨부파일 전송
        var ovtimeAplyYn = dsMobileEditDtl.getValue(0, "OVTIME_APLY_YN");
        if (ovtimeAplyYn == "Y") {
            var vcFileUpload1 = app.lookup('cmnsinglefileupload4');    // 시작시간첨부파일
            if (vcFileUpload1.isFileModified()) {
                vcFileUpload1.send(fn_fileUpload1Callback);
            } else {
                doSave();
            }
        } else {
            doSave();
        }
        
    };
    
    function fn_update_cancel() {
        
        // 데이터 셋 초기값 전환
        dsMobileEditDtl.revert();
        
        // 바인딩된 데이터맵 초기화
        dmCmmnReportDtl.setValue("ETC_DTL_CN", dsReportDtl.getValue(0, "ETC_DTL_CN"));
            
        util.Control.redraw(app, msSelectFrmId);
        
        setDetailInfo("READ");
    };
    
    if (msReprtsDtlType == "UPDATE") {
        // 변경 사항 체크
//        if (!_isModified()) {
//            util.Msg.alert(app, "INF-M006", null, fn_update_cancel);
//            return false;
//        }

        var etcDtlCnTextArea = getEtcCnTextAreaId(deptCd);
        var etcDtlCn = app.lookup(etcDtlCnTextArea).getValue();
        
        if (deptCd == "324" || deptCd == "325") {
            // 사이버상담, 사이버아웃리치
            // dmCmmnReportDtl.getValue("ETC_DTL_CN");
            var indexSn = util.DataSet.getValue(app, "dsReportDtl", 0, "TASKWK_REPRTS_INDEX_SN");
            var latenCn = util.DataMap.getValue(app, "dmCmmnReportDtl", "LATEN_CN");
            var voRowData = {
                "TASKWK_REPRTS_INDEX_SN" : indexSn,
                "LATEN_CN" : latenCn,
                "ETC_DTL_CN" : etcDtlCn,
            };
            
            var rowCount = util.DataSet.getRowCount(app, "dsReportDtl");
            console.log("dsReportDtl.rowCount: ", rowCount);
            if (rowCount == 1) {
                util.DataSet.insertRow(app, "dsReportDtl", 1, false, voRowData);
                dsReportDtl.setRowState(1, RowState.UPDATED);    
            } else {
                dsReportDtl.getRow(1).setRowData(voRowData);
            }
            console.log("dsReportDtl.getRowData: ", dsReportDtl.getRowData(1));
            
        } else if (deptCd == "326") {
            dsMobileEditDtl.setValue(0, "ETC_DTL_CN", etcDtlCn);
        }
        
        // 유효성 체크
        if (!util.validate(app, msSelectFrmId)) return;
        
        // 모바일상담 데이터 셋 로우상태 체크
        var rowState = dsMobileEditDtl.getRowState(0);
        console.log("dsMobileEditDtl: rowState=", rowState);
        console.log("dsMobileEditDtl: ", dsMobileEditDtl.getRowDataRanged());
        
        util.Msg.confirm(app, "업무 보고서를 수정하시겠습니까?", null, fn_update_submit, fn_update_cancel);
    }
}

/*
 * "수정" 버튼(btnModify)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnModifyClick(e){
    var btnModify = e.control;
    
    // 2022-12-01 수정시 기타보고사항 변경가능하도록 처리
    app.getContainer().scrollTo(0, 0);
    setDetailInfo("UPDATE");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "업무 보고서를 삭제하시겠습니까?", null, function() {
        // 삭제 서브미션 호출
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                var subDelete = app.lookup("subDelete");
                var resultYn = subDelete.getMetadata("RESULT_OK");
                var resultMsg = "";
                if (resultYn == "N") {
                    resultMsg = subDelete.getMetadata("RESULT_MSG");
                } else {
                    resultMsg = "삭제되었습니다.";
                }
                
                util.Msg.alert(app, resultMsg, null, function(){
                    // 팝업 닫기
                    app.close({type : "reload"});
                });
            }
        });
    });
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
 * "취소" 버튼(btnCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancelClick(e){
    var btnCancel = e.control;
    
    app.getContainer().scrollTo(0, 0);
    
    var dmCmmnReportDtl = app.lookup("dmCmmnReportDtl");
    var dsReportDtl = app.lookup("dsReportDtl");
    var dsMobileEditDtl = app.lookup("dsMobileEditDtl");
    
    if (_isModified()) {
        util.Msg.confirm(app, "CRM-M003", app.lookup(msSelectFrmId).fieldLabel, function() {
            // 데이터 셋 초기값 전환
            dsMobileEditDtl.revert();
            
            // 바인딩된 데이터맵 초기화
            dmCmmnReportDtl.getHeaders().forEach(function(dataHdr){
                var vsColNm = dataHdr.getName();
                //console.log("onBtnCancelClick: vsColNm=", + vsColNm);
                var vsOriGinVal = dataHdr.userAttr("originVal");
                //console.log("onBtnCancelClick: vsOriGinVal=", + vsOriGinVal);
                dmCmmnReportDtl.setValue(vsColNm, vsOriGinVal);
            });
            dmCmmnReportDtl.setValue("ETC_DTL_CN", dsReportDtl.getValue(0, "ETC_DTL_CN"));
            
            util.Control.redraw(app, msSelectFrmId);
            
            setDetailInfo("READ");
        });
        
    } else {
        setDetailInfo("READ");    
    }
}

/*
 * "채팅내역보기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    showChttDscsnHistbInqPopup(app.lookup("dsReportDtl"));
}

/*
 * "게시글보기" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    
    showNtabrdDscsnHistbInqPopup(app.lookup("dsReportDtl"));
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbxOvtimeMblaValueChange(e){
    var cbxOvtimeMbla = e.control;
    
    if (cbxOvtimeMbla.value == 'Y') {
        util.Control.setVisible(app, true, "grp36");
    }
    else {
        util.Control.setVisible(app, false, "grp36");   
    }
}

/*
 * "시간외신청" 버튼(btnOvtimeAply1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnOvtimeAply1Click(e){
    var btnOvtimeAply1 = e.control;
    
    showOvtimeAplyHistbPopup(app.lookup("dsReportDtl"));
}

/*
 * "시간외신청" 버튼(btnOvtimeAply2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnOvtimeAply2Click(e){
    var btnOvtimeAply2 = e.control;
    
    showOvtimeAplyHistbPopup(app.lookup("dsReportDtl"));
}
