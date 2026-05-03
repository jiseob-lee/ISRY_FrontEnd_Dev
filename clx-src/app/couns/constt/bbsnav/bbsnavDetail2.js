/************************************************
 * @파일명 : bbsoutDetail.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 18. 오후 5:27:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인: KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-10
 * - 디자인: KIM MYEONGHEE 2022-07-20
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var msBrdDtlType = "READ";
var oBbscttTypeSeCd = ""; //게시글유형구분코드
var oCrisisCd = ""; 
var oBbscttEsntalNo = "";
var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
var voUserId = util.Auth.getUserInfo(app, "USER_ID");
var bbscrsYN = "";
/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var user = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            oBbscttEsntalNo = app.lookup("dsBoardList").getValue(0, "BBSCTT_ESNTAL_NO");
            var dmDtlParam = app.lookup("dmDtlParam").getDatas();
            
            console.log("dmDtlParam.RETE_ESNTAL_NO ::: " + dmDtlParam.RETE_ESNTAL_NO);
            console.log("dmDtlParam.BBSCTT_ESNTAL_NO ::: " + dmDtlParam.BBSCTT_ESNTAL_NO);
            console.log("dmDtlParam.BBSCTT_TYPE_SE_CD ::: " + dmDtlParam.BBSCTT_TYPE_SE_CD);
            
            var dsBoardList = app.lookup("dsBoardList");
            var dsCouns = app.lookup("dsCouns");
            var dmCouns = app.lookup("dmCouns");
            
            var asgnWorkDay = dsBoardList.getValue(0, "REG_DT");
            
            // 상담자할당 근무일자 ▷ 할당된 근무일자가 존재하면 setValue 후 서브미션(subInsertCounselor) 호출
            console.log("REG_DT ::: " + asgnWorkDay);
            if (asgnWorkDay != null && asgnWorkDay != "") {
                dmCouns.setValue("WORK_YMD", asgnWorkDay);
                counselorlist();
                
            /*
             * 2023.06.02 추가 - Jeong.Won.Je
             * 상담원이 할당된 게시글을 상세페이지를 조회하고 상담원이 할당되지 않은 게시글의 상세페이지 조회시 상담원 할당 ComboBox의 데이터셋이 그대로 존재
             * → 상담원 할당 ComboBox의 데이터셋(dsCouns) 데이터 Clear 추가
             */
            } else {
                dsCouns.clearData();
            }
            
            util.Control.redraw(app, "grpDetail");
        }
    });
};

/**
 * 2023.04.17 - 사용안함
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doDtlSave(psStatus) {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subDtlSave", function(pbSuccess) {
        if (pbSuccess) {
            // 저장여부
            mbIsSave = true;
            
            // 삭제시 재조회
            if (psStatus == "DELETE") {
                var voHostApp = app.getHostAppInstance();
                if (voHostApp.hasAppMethod("selectMdiItem")) {
                    voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
                }
            } else {
                // 저장시 재조회를 위한 게시글 시퀀스값 저장            
                var vnBbsENo = app.lookup("subDtlSave").getMetadata("BBSCTT_ESNTAL_NO");
                
                console.log("oBbscttEsntalNo 999 :::: " + oBbscttEsntalNo);
                console.log("vnBbsENo 999 :::: " + vnBbsENo);
                console.log("oBbscttEsntalNo 999 :::: " + oBbscttEsntalNo);
                
//                if(oBbscttEsntalNo == null || oBbscttEsntalNo == "null" || oBbscttEsntalNo == ""){
//                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
//                }else{
//                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", oBbscttEsntalNo);    
//                }
                
                if(vnBbsENo != null || vnBbsENo != "null" || vnBbsENo != ""){
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                }else{
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", oBbscttEsntalNo);    
                }
                
                doDtlList("save");
            }
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var dsBoardList = app.lookup("dsBoardList");
    var dsDtlReply = app.lookup("dsDtlReply");
    var dmDtlParam = app.lookup("dmDtlParam");
    
    var vcGrpBoard = app.lookup("grpBoardDtl");
    var vcGrpBoardLayout = vcGrpBoard.getLayout();
    
    var vcBoardTitle = app.lookup("comFormTitle");
    var vcListBtn = app.lookup("btnList");
    
    if (psType != "CREATE" && !poData.BBSCTT_ESNTAL_NO) {
        util.Msg.alert(app, "데이터가 존재하지 않습니다. 관리자에게 문의하세요.", null, function() {
            
            // 목록 페이지로 이동
            vcListBtn.click();
        }, "안내");
    } else {
        dmDtlParam.build(poData);
    
        // 1. 게시글유형구분코드 별로 고유 Row Visible 처리
        var vaBbscttType = dmDtlParam.getValue("BBSCTT_TYPE_SE_CD");
        var vcCrisisLabelOutput = app.lookup("optCrisisMngSeCd2");
        var vcCrisisGroup = app.lookup("grpCrisisMng");
        var vcClienaGradeGroup = app.lookup("grpClienaGrade");
    
        if (vaBbscttType == '31') {
            vcBoardTitle.title = "네이버"
            vcGrpBoardLayout.setRowVisible(1, true);
            vcGrpBoardLayout.setRowVisible(8, false);
            
            vcGrpBoard.replaceConstraint(vcClienaGradeGroup, {
                "rowIndex" : 4,
                "colIndex" : 3,
                "colSpan" : 3
            });
            vcGrpBoard.replaceConstraint(vcCrisisLabelOutput, {
                "rowIndex" : 4,
                "colIndex" : 6
            });
            vcGrpBoard.replaceConstraint(vcCrisisGroup, {
                "rowIndex" : 4,
                "colIndex" : 7
            });
        } else {
            vcGrpBoardLayout.setRowVisible(1, false);
            vcGrpBoardLayout.setRowVisible(8, true);
            
            vcGrpBoard.replaceConstraint(vcClienaGradeGroup, {
                "rowIndex" : 4,
                "colIndex" : 3,
                "colSpan" : 5
            });
            vcGrpBoard.replaceConstraint(vcCrisisLabelOutput, {
                "rowIndex" : 3,
                "colIndex" : 4
            });
            vcGrpBoard.replaceConstraint(vcCrisisGroup, {
                "rowIndex" : 3,
                "colIndex" : 5
            });
        }
        
        if (vaBbscttType == '18') {
            vcBoardTitle.title = "카카오톡 오픈채팅"
            vcGrpBoardLayout.setRowMinHeight(2, 455);
            vcGrpBoardLayout.setRowVisible(3, true);
        } else {
            vcGrpBoardLayout.setRowMinHeight(2, 430);
            vcGrpBoardLayout.setRowVisible(3, false);
        }
        
        if (vaBbscttType == '36') {
            vcBoardTitle.title = "구글"
        }
        
        // CRUD에 따른 화면 구성 함수
        setDtlCrud(psType);
        
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                if (psType == "CREATE") {
                    dsBoardList.clear();
                    dsDtlReply.clear();
                    util.Control.reset(app, "cmnHtmlEditor");
                    
                    if (vaBbscttType != '31') {
                        vcGrpBoardLayout.setRowVisible(8, false);
                    }
                
                    dsBoardList.insertRowData(0, true, poData);
                    
                    dsBoardList.setValue(0, "WRTR_NM_ENCPT", voUserNm);
                    dsBoardList.setValue(0, "WRTR_ID", voUserId);
                    
                    console.log("dsBoardList ::: " + dsBoardList.getRowData(0).BBSCTT_TYPE_SE_CD);
                    
                    util.Control.redraw(app, "grpBoardDtl");
                } else {
                    doDtlList();
                }
            
            }
        });
    }
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var vcGrpCont       = app.lookup("grpCont");
    var vcGrpCont2      = app.lookup("grpCont2");
    var vcGrpHpgeUrl    = app.lookup("grpHpgeUrl");
    var vcEditer        = app.lookup("cmnHtmlEditor");
    var voDmDtlParma    = app.lookup("dmDtlParam");
    var vaBbscttType    = voDmDtlParma.getValue("BBSCTT_TYPE_SE_CD");
//    util.Control.setReadOnly(app, true, "grpBoardDtl");

    /*
     * 1. 원글 내용 및 답글 내용 Control Visible 처리
     * 2. 각 Control readOnly&Enabled 처리
     * 3. Button Visible 처리
     */
    
    msBrdDtlType = psType;
    
    if (psType == "READ") {
        
        if(vaBbscttType == "31") {
            
            // grpHpgeUrl setColumnVisible 처리
            vcGrpHpgeUrl.getLayout().setColumnVisible(0, false);
            vcGrpHpgeUrl.getLayout().setColumnVisible(1, true);
        }
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont2.getLayout().setRowVisible(0, true);
        vcGrpCont2.getLayout().setRowVisible(1, false);
        
        // 원글 Control 통제
        util.Control.setEnable(app, true, ["grpCnsltntAsgn", "grpCrisisMng", "grpReteDlivCmptn"]);      // 상담원할당, 위기관리구분, 답글전달 완료
        util.Control.setEnable(app, false, ["rdbSxdc", "cbgYngbgsStts", "grpLinkPrcs"]);                // 내담자 성별, 상담대상구분, 연계처리내역
        util.Control.setEnable(app, false, ["cmbAcbg", "cmbGrade", "cmbGrdtn"]);                        // 내담자 학력
        util.Control.setEnable(app, false, ["cmbPetbc", "ipbPetbcCn"]);                                 // 피상담자구분
        util.Control.setEnable(app, false, ["cmb14", "cmb15", "cmb16", "cmb17"]);                       // 문제상태
        util.Control.setReadOnly(app, true, ["ipbTitle2", "grpProbmStts"]);                             // 제목, 문제영역
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : true / 저장,취소 : false
        util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        
        // 연계상담에서 온경우 버튼 숨김
        if (bbscrsYN == "Y") {
            util.Control.setVisible(app, false, ["btn4", "btnSave", "btnRevise", "btnRestore", "btnDelete", "btnList"]);
        }
        
    } else {
        var dsBoardList = app.lookup("dsBoardList");
        var dsDtlReply = app.lookup("dsDtlReply");
        
        if(vaBbscttType == "31") {
            
            // grpHpgeUrl setColumnVisible 처리
            vcGrpHpgeUrl.getLayout().setColumnVisible(0, true);
            vcGrpHpgeUrl.getLayout().setColumnVisible(1, false);
        }
        
        // 원글(AYE100) HtmlSnippet&HtmlEditor Visible 처리
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);
        
        // 원글 Control 통제
        util.Control.setEnable(app, false, ["grpCnsltntAsgn", "grpCrisisMng", "grpReteDlivCmptn"]);
        util.Control.setEnable(app, true, ["rdbSxdc", "cmbAcbg", "cmbPetbc", "cbgYngbgsStts", "grpLinkPrcs"]);
        util.Control.setReadOnly(app, false, ["ipbTitle2", "grpProbmStts"]);
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : false / 저장,취소 : true
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        
        if (psType == "UPDATE") {
            
            // 게시글유형구분코드 != '31' and 답글 데이터 존재 안할때 ▷ 데이터셋 Insert
            if(vaBbscttType != "31") {
                // 답글(AYE120) HtmlSnippet&텍스트에리어 Visible 처리
                vcGrpCont2.getLayout().setRowVisible(0, false);
                vcGrpCont2.getLayout().setRowVisible(1, true);
                
                console.log("dsDtlReply.getRowCount() ::: " + dsDtlReply.getRowCount());
                
                if (dsDtlReply.getRowCount() == 0) {
                    dsDtlReply.insertRow(0);
                    
                    dsDtlReply.setValue(0, "BBSCTT_ESNTAL_NO", dsBoardList.getValue(0, "BBSCTT_ESNTAL_NO"))
                    dsDtlReply.setValue(0, "BBSCTT_TYPE_SE_CD", dsBoardList.getValue(0, "BBSCTT_TYPE_SE_CD"))
                }
            }
            
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(dsBoardList.getValue(0, "BBSCTT_CN"), false);                  
            });
            
            // 내담자 학력 Enabled 처리
            if (dsBoardList.getValue(0, "ACBG_SE_CD") != "") {
                cmbAcbgSelectionChange("UPDATE");
                cmbGradeSelectionChange("UPDATE");
            }
            
            // 피상담자구분 Enabled 처리
            if (dsBoardList.getValue(0, "REAL_CONSTT_SE_CD") != "") {
                cmbPetbcSelectionChange("UPDATE");
            }
            
            // 문제상태 Enabled 처리
            if (dsBoardList.getValue(0, "PROBM_STTS_LCLAS_SE_CD") != "") {
                cmbProbmSttsLclasSelectionChange("UPDATE");
                cmbProbmSttsMlsfcSelectionChange("UPDATE");
                cmbProbmSttsSclasSelectionChange("UPDATE");
                cmbProbmCasLclasSelectionChange("UPDATE");
                cmbProbmCasSclasSelectionChange("UPDATE");
            }
            
        } else if (psType == "CREATE") {
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue("", false);
            });
            
            util.Control.setVisible(app, false, ["btnRestore"]);

        }
    }
}

/**
 * 목록창 전환
 */
function selectMdiListItem() {
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
    
    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad3(e){
    
    console.log("연계상담게시판 voInitValue ::: " + app.getHostProperty("initValue"));
    
    if (app.getHostProperty("initValue") != null && app.getHostProperty("initValue") != "") {
        bbscrsYN = "Y";
        
        var voInitValue = app.getHostProperty("initValue");
        console.log("initValue : ", voInitValue);
        var voInitValue = app.getHostProperty("initValue");
        var dmDtlParam = app.lookup("dmDtlParam"); 
        
        if(voInitValue["type"] == "bbscrs") {
            dmDtlParam.setValue("BBSCTT_ESNTAL_NO", voInitValue["bbscttEsntalNo"]);
            dmDtlParam.setValue("BBSCTT_TYPE_SE_CD", voInitValue["bbscttTypeSeCd"]);
            dmDtlParam.setValue("NUM", 1);
            
            doDtlList();
            
            util.Control.setVisible(app, false, ["btn4", "btnSave", "btnRevise", "btnRestore", "btnDelete"]);
                
        }
    }   
}

// ------------------------------------------------------------------------------------------------------------------------------------
// URL(홈페이지 주소) 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * 인풋 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onIpbHpgeUrlClick(e){
    var ipbHpgeUrl = e.control;
    
    var voDsBrdDtlList  = app.lookup("dsBoardList");
    var linkUrl         = voDsBrdDtlList.getValue(0, "HPGE_URL_ADDR");
    
    if (ipbHpgeUrl.readOnly) {
        if (linkUrl != null && linkUrl != "") {
            window.open(linkUrl, "CafeOpen", "target='_blank'");
        }
    }
}

/*
 * 아웃풋(optHpgeUrl)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptHpgeUrlClick(e){
    var optHpgeUrl = e.control;
    
    var voDsBrdDtlList  = app.lookup("dsBoardList");
    var linkUrl         = voDsBrdDtlList.getValue(0, "HPGE_URL_ADDR");
    
    if (linkUrl != null && linkUrl != "") {
        window.open(linkUrl, "CafeOpen", "target='_blank'");
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// URL(홈페이지 주소) 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 상담원할당 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e) {
    var dti1 = e.control;
    
    var selectedDay = dti1.value;
    
    var dmCouns = app.lookup("dmCouns");
    var vcCounselorCmb = app.lookup("cmb1");
    
    dmCouns.setValue("WORK_YMD", selectedDay);
    vcCounselorCmb.selectItem(0);
    
    counselorlist();
}

function counselorlist() {
    
    // 선택한 근무일자에 해당하는 근무자 List 조회
    util.Submit.send(app, "subCounselorList", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("grpCnsltntAsgn").redraw();
        }
    });
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click2(e) {
    var btn3 = e.control;
    
    // 그룹 권한 구분 체크
    var userGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    
    if (userGroupAuthrt != 340) { // 관리자 (1,2),  상담원 (3)
    
        var dmSaveCounselor = app.lookup("dmSaveCounselor");
        var dsBoardList = app.lookup("dsBoardList");
        var selectedDay = app.lookup("dti1").value;
        var selectedConsttId = app.lookup("cmb1").value;
        
        if (selectedConsttId.length > 0) {
            dmSaveCounselor.setValue("BBSCTT_ESNTAL_NO", dsBoardList.getValue(0, "BBSCTT_ESNTAL_NO"));
            dmSaveCounselor.setValue("BBSCTT_TYPE_SE_CD", dsBoardList.getValue(0, "BBSCTT_TYPE_SE_CD"));
            dmSaveCounselor.setValue("CONSTT_ID", selectedConsttId);
            dmSaveCounselor.setValue("REG_DT", selectedDay);
            
            // 상담원 할당 저장
            util.Msg.confirm(app, "CRM-M001", null, function() {
                util.Submit.send(app, "subSaveCounselor", function(pbSuccess) {
                    if (pbSuccess) {
//                        util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", no);
//                        util.DataMap.setValue(app, "dmDtlParam", "NUM", 1);
                        doDtlList("save");
                    }
                });
            });
        } else {
            util.Msg.alert(app, "상담원을 선택해주세요.", null, null, "안내");
        }
        
    } else {
        util.Msg.alert(app, "상담자할당은 관리자 권한입니다.");
    }
    
}

/*
 * "취소" 버튼(btnCnsltntAsgnRtrcn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCnsltntAsgnRtrcnClick(e){
    var btnCnsltntAsgnRtrcn = e.control;
    
    var dsBoardList = app.lookup("dsBoardList");
    var vaAsgnWorkDay = dsBoardList.getValue(0, "REG_DT");
    var vaAsgnCnsltntId = dsBoardList.getValue(0, "CONSTT_ID");
    
    if (vaAsgnWorkDay != "" && vaAsgnCnsltntId != "") {
        util.Msg.confirm(app, "CRM-M016", "등록된 할당내역", function() {
            
            // 서브미션 호출
            util.Submit.send(app, "subDeleteCnsltntAsgn", function(pbSuccess) {
                if (pbSuccess) {
                    doDtlList("save");
                }
            });
        });
    } else {
        util.Msg.alert(app, "등록된 할당내역이 없으므로 취소가 불가능합니다.\n상담원 할당을 진행해주세요.");
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 상담원할당 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 내담자 학력 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
function cmbAcbgSelectionChange(psState){
    
    var vcAcbgCombo = app.lookup("cmbAcbg");        // 학력구분
    var vcGradeCombo = app.lookup("cmbGrade");      // 학년구분
    var vcGrdtnCombo = app.lookup("cmbGrdtn");      // 졸업상태구분
    
    console.log("psState ::: " + psState);
    if (psState != "UPDATE") {
        vcGradeCombo.value = "";     // 학년구분 초기화
        vcGrdtnCombo.value = "";    // 졸업상태구분 초기화
    }
    
    var vcAcbgComboVal = vcAcbgCombo.value;
    console.log("vcAcbgComboValue ::: " + vcAcbgComboVal);
    
    if (vcAcbgComboVal == '0' || vcAcbgComboVal == '01' || vcAcbgComboVal == '91' || vcAcbgComboVal == '92' || vcAcbgComboVal == '') {
        vcGradeCombo.enabled = false;
    } else {
        vcGradeCombo.enabled = true;
    }
    
    vcGrdtnCombo.enabled = false;
    
    switch (vcAcbgComboVal) {
        case "01": // 미취학
        case "91": // 무학
        case "92": // 무응답
            vcGradeCombo.value = ""; // 학년구분
            break;
        case "02": // 초등학교
            vcGradeCombo.filterExp = "value == '' || value < 7";
            break;
        case "03": // 중학교
        case "04": // 고등학교
            vcGradeCombo.filterExp = "value == '' || value < 4";
            break;
        case "05": // 대학
            vcGradeCombo.filterExp = "value == '' || value < 5";
            break;
        case "06": // 대학원            
        case "07": // 전문대
            vcGradeCombo.filterExp = "value == '' || value < 3";
            break;
    }
}

function cmbGradeSelectionChange(psState) {
    
    var vcAcbgCombo = app.lookup("cmbAcbg");        // 학력구분
    var vcGradeCombo = app.lookup("cmbGrade");      // 학년구분
    var vcGrdtnCombo = app.lookup("cmbGrdtn");      // 졸업상태구분
    
    if (psState != "UPDATE") {
        vcGrdtnCombo.value = "";            // 졸업상태구분 초기화
    }
    
    var vcGradeComboVal = vcGradeCombo.value;
    console.log("vcGradeComboVal ::: " + vcGradeComboVal);
    
    if (vcGradeComboVal == '0' || vcGradeComboVal == null || vcGradeComboVal == '') {
        vcGrdtnCombo.enabled = false;
    } else {
        vcGrdtnCombo.enabled = true;
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 내담자 학력 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 위기관리 함수 및 답글전달 완료 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "저장" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
//    if (app.lookup("dsBoardList").getValue(0, "BBSCTT_ESNTAL_NO").toString().length == 0) {
//        util.Msg.alert(app, "위기관리 내용을 확인하세요.");
//        return false;
//    }
//    // 위기유형 저장
//    util.Msg.confirm(app, "CRM-M001", null, function() {
//        util.Submit.send(app, "subInsertCrisis", function() {
//            util.Msg.notify(app, "저장 되었습니다.");
//        });
//    });

    var initValue={
        bbscttNo    :   util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
        bbscttCd    :   util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_TYPE_SE_CD")
//        clienaId    :   util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID"), // 내담자아이디
//        clienaNm    :   util.DataSet.getValue(app, "dsBoardList", 0, "WRTR_NM_ENCPT") // 내담자명
    };
    
    console.log(" initValue 111===> " + util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"));
    console.log(" initValue 222===> " + util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_TYPE_SE_CD"));
    console.log(" initValue 333===> " + util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID"));
    console.log(" initValue 444===> " + util.DataSet.getValue(app, "dsBoardList", 0, "WRTR_NM_ENCPT"));
    
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvDetail", "연계 상담 보기", 940, 760, function(){
        doDtlList();
    }, initValue);
}

/*
 * "전달완료" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var dsBoardList = app.lookup("dsBoardList");
    var reteDlivCmptnYN = dsBoardList.getValue(0, "RETE_DLIV_CMPTN_YN");
    
    if (reteDlivCmptnYN != 'Y') {
        util.Msg.confirm(app, "답글전달 완료에 체크하시겠습니까?", null, function() {
            dsBoardList.setValue(0, "RETE_DLIV_CMPTN_YN", "Y");
            
            // 서브미션 호출
            util.Submit.send(app, "subUpdateReteDlivCmptn", function(pbSuccess) {
                if (pbSuccess) {
                    doDtlList("save");
                }
            });
        });
    } else {
        util.Msg.confirm(app, "이미 답글전달 완료된 상담글입니다. 취소하시겠습니까?", null, function() {
            dsBoardList.setValue(0, "RETE_DLIV_CMPTN_YN", "N");
            
            // 서브미션 호출
            util.Submit.send(app, "subUpdateReteDlivCmptn", function(pbSuccess) {
                if (pbSuccess) {
                    doDtlList("save");
                }
            });
        });
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 위기관리 함수 및 답글전달 완료 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 피상담자구분 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
function cmbPetbcSelectionChange(psState) {
    
    var vcPetbcCombo = app.lookup("cmbPetbc");
    var vcPetbcEtcIpb = app.lookup("ipbPetbcCn");
    
    var vcPetbcComboVal = vcPetbcCombo.value;
    
    if (psState != "UPDATE") {
        vcPetbcEtcIpb.value = "";
    }
    
    if (vcPetbcComboVal == "99") {
        vcPetbcEtcIpb.enabled = true;
    } else {
        vcPetbcEtcIpb.enabled = false;
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 피상담자구분 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 문제상태 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
function cmbProbmSttsLclasSelectionChange(psState) {
    
    var vcSttsLclasCombo = app.lookup("cmb13");
    var vaNewSelt = vcSttsLclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsLclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD", psState);
}

function cmbProbmSttsMlsfcSelectionChange(psState) {
    
    var vcSttsMlsfcCombo = app.lookup("cmb14");
    var vaNewSelt = vcSttsMlsfcCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsMlsfcCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD", psState);
}

function cmbProbmSttsSclasSelectionChange(psState) {
    
    var vcSttsSclasCombo = app.lookup("cmb15");
    var vaNewSelt = vcSttsSclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsSclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD", psState);
}

function cmbProbmCasLclasSelectionChange(psState) {
    
    var vcCasLclasCombo = app.lookup("cmb16");
    var vaNewSelt = vcCasLclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcCasLclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_CAS_LCLAS_SE_CD", psState);
}

function cmbProbmCasSclasSelectionChange(psState) {
    
    var vcCasSclasCombo = app.lookup("cmb17");
    var vaNewSelt = vcCasSclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcCasSclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_CAS_SCLAS_SE_CD", psState);
}

/**
 * 문제상태및원인분류코드 상위분류 선택시 하위 분류가 없는경우 비활성화 처리 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
    PROBM_STTS_LCLAS_SE_CD 문제상태대분류
    PROBM_STTS_MLSFC_SE_CD 문제상태중분류
    PROBM_STTS_SCLAS_SE_CD 문제상태소분류
    PROBM_CAS_LCLAS_SE_CD  문제원인대분류
    PROBM_CAS_SCLAS_SE_CD  문제원인소분류
 */
function selectProbmSection(vsNewVal, CodeId, psState) {
    
    // param Null 일경우 return false
    //    if (ValueUtil.isNull(vsNewVal)) return false;
    if (ValueUtil.isNull(CodeId)) return false;
    
    // 상위코드 선택여부 체크
    //comboSelectUpCmmnsCheck(CodeId);
    
    // 문제상태대분류, 문제원인대/소분류 기타(입력 선택시)
    //    comboEtcValueCheck(CodeId);
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb14");
    var vcCmbProbmLv3 = app.lookup("cmb15");
    var vcCmbProbmLv4 = app.lookup("cmb16");
    var vcCmbProbmLv5 = app.lookup("cmb17");
    
    // 문제상태대분류
    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        vcCmbProbmLv3.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        vcCmbProbmLv4.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 대분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv2.putValue("");
            vcCmbProbmLv3.putValue("");
            vcCmbProbmLv4.putValue("");
            vcCmbProbmLv5.putValue("");
        }
        
        // 문제상태중분류
    } else if (CodeId == "PROBM_STTS_MLSFC_SE_CD") {
        // 중분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv3.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
//        vcCmbProbmLv4.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
//        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 중분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv3.putValue("");
            vcCmbProbmLv4.putValue("");
            vcCmbProbmLv5.putValue("");
        }
        
        // 문제상태소분류
    } else if (CodeId == "PROBM_STTS_SCLAS_SE_CD") {
        // 소분류 선택에 따른 하위 콤보 값 필터링
//        vcCmbProbmLv4.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
//        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 소분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv4.putValue("");
            vcCmbProbmLv5.putValue("");
        }
        
        // 문제원인대분류
    } else if (CodeId == "PROBM_CAS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 대분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv5.putValue("");
        }
    }
    
    // 하위분류 콤보박스 rowCount 개수 확인
    var rowCnt = [vcCmbProbmLv2.getItemCount(), vcCmbProbmLv3.getItemCount(), vcCmbProbmLv4.getItemCount(), vcCmbProbmLv5.getItemCount()];
    rowCnt.forEach(function(rowCnt, idx) {
        //console.log("rowCnt=[" + idx + "] = " + rowCnt + "");
        
        // 하위분류가 유무 여부 체크
        if (rowCnt == 1) {
            /* 하위분류 없음 */
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, false, "cmb14");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmb15");
                    break;
                case 2:
                    util.Control.setEnable(app, false, "cmb16");
                    
                    break;
                case 3:
                    util.Control.setEnable(app, false, "cmb17");
                    break;
            }
        } else {
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, true, "cmb14");
                    break;
                case 1:
                    util.Control.setEnable(app, true, "cmb15");
                    break;
                case 2:
                    util.Control.setEnable(app, true, "cmb16");
                    break;
                case 3:
                    util.Control.setEnable(app, true, "cmb17");
                    break;
            }
        }
    });
}

/*
 * 사용하지 않는 함수 - 2023.04.18
 */
function comboEtcValueCheck(CodeId) {
    
    if (ValueUtil.isNull(CodeId)) return false;
    
    var vcGrdProbmFormLot = app.lookup("grpProbmStts").getLayout(); // 프리폼 레이아웃
    var dmProbmSttsCasCode = app.lookup("dmSelectCodes"); // dataMap
    
    var vcCmbLv1Val = dmProbmSttsCasCode.getValue("PROBM_STTS_LCLAS_SE_CD");
    var vcCmbLv2Val = dmProbmSttsCasCode.getValue("PROBM_STTS_MLSFC_SE_CD");
    var vcCmbLv3Val = dmProbmSttsCasCode.getValue("PROBM_STTS_SCLAS_SE_CD");
    var vcCmbLv4Val = dmProbmSttsCasCode.getValue("PROBM_CAS_LCLAS_SE_CD");
    var vcCmbLv5Val = dmProbmSttsCasCode.getValue("PROBM_CAS_SCLAS_SE_CD");
    
    var dsProbmSttsLclasSeCd = app.lookup("dsProbmSttsLclasSeCd");
    var dsProbmSttsMlsfcSeCd = app.lookup("dsProbmSttsMlsfcSeCd");
    var dsProbmSttsSclasSeCd = app.lookup("dsProbmSttsSclasSeCd");
    var dsProbmCasLclasSeCd = app.lookup("dsProbmCasLclasSeCd");
    var dsProbmCasSclasSdCd = app.lookup("dsProbmCasSclasSeCd");
    
    switch (CodeId) {
        
        case "PROBM_STTS_LCLAS_SE_CD": // 문제상태대분류
            var arrCmbLv1Val = [];
            var arrCmbLv1EtcVal = [];
            
            dsProbmSttsLclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsLclasSeCd, idx) {
                
                var valueNm = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE;
                if (valueNm == "기타") {
                    arrCmbLv1EtcVal.push(value);
                } else {
                    arrCmbLv1Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv1Val.length; i++) {
                if (arrCmbLv1EtcVal[i] == vcCmbLv1Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv1Val[i] == vcCmbLv1Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
            
        case "PROBM_STTS_MLSFC_SE_CD": // 문제상태중분류
            var arrCmbLv2Val = [];
            var arrCmbLv2EtcVal = [];
            
            dsProbmSttsMlsfcSeCd.getRowDataRanged().forEach(function(dsProbmSttsMlsfcSeCd, idx) {
                var valueNm = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE;
                
                // 기타 다건일 경우
                if (valueNm == "기타") {
                    arrCmbLv2EtcVal.push(value);
                } else {
                    arrCmbLv2Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv2Val.length; i++) {
                if (arrCmbLv2EtcVal[i] == vcCmbLv2Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv2Val[i] == vcCmbLv2Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
            
        case "PROBM_STTS_SCLAS_SE_CD": // 문제상태소분류
            var arrCmbLv3Val = [];
            var arrCmbLv3EtcVal = [];
            
            dsProbmSttsSclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsSclasSeCd, idx) {
                
                var valueNm = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv3EtcVal.push(value);
                } else {
                    arrCmbLv3Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv3Val.length; i++) {
                if (arrCmbLv3EtcVal[i] == vcCmbLv3Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv3Val[i] == vcCmbLv3Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
            
        case "PROBM_CAS_LCLAS_SE_CD": // 문제원인대분류
            var arrCmbLv4Val = [];
            var arrCmbLv4EtcVal = [];
            
            dsProbmCasLclasSeCd.getRowDataRanged().forEach(function(dsProbmCasLclasSeCd, idx) {
                
                var valueNm = dsProbmCasLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmCasLclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv4EtcVal.push(value);
                } else {
                    arrCmbLv4Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv4Val.length; i++) {
                if (arrCmbLv4EtcVal[i] == vcCmbLv4Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv4Val[i] == vcCmbLv4Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
            
        case "PROBM_CAS_SCLAS_SE_CD": // 문제원인소분류
            var arrCmbLv5Val = [];
            var arrCmbLv5EtcVal = [];
            
            dsProbmCasSclasSdCd.getRowDataRanged().forEach(function(dsProbmCasSclasSdCd, idx) {
                
                var valueNm = dsProbmCasSclasSdCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmCasSclasSdCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv5EtcVal.push(value);
                } else {
                    arrCmbLv5Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv5Val.length; i++) {
                if (arrCmbLv5EtcVal[i] == vcCmbLv5Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv5Val[i] == vcCmbLv5Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
            
        default:
            break;
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 문제상태 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 연계처리내역 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "의뢰경로 조회";
    
    var voInitValue = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 1400, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsBoardList = app.lookup("dsBoardList");
            
            if ("99" == voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]) {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]); // 접수의뢰경로구분명
            } else {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]); // 접수의뢰경로구분명
            }
        }
        app.lookup("grpDetail").redraw();
        
    }, voInitValue);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputRqstCoursSearch(e){
    var comSearchInputRqstCours = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "의뢰경로 조회";
    
    var voInitValue = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 1400, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsBoardList = app.lookup("dsBoardList");
            
            if ("99" == voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]) {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]); // 접수의뢰경로구분명
            } else {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]); // 접수의뢰경로구분명
            }
        }
        app.lookup("grpDetail").redraw();
        
    }, voInitValue);
    
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 연계처리내역 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// CRUD Button 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    /*
     * validation Check
     * 1. 게시글 제목 - AYE100 ok
     * 2. 게시글 내용 - AYE100 ok  
     * 3. 내담자 성별 - AYE100 ok
     */
    
    var _isModified = false;
    
    var dsBoardList = app.lookup("dsBoardList");
    var dsDtlReply = app.lookup("dsDtlReply");
    var vcBoardTitle = app.lookup("ipbTitle2");
    var vcEditer = app.lookup("cmnHtmlEditor");
    
    var vcboardTitleVal = vcBoardTitle.value;
    
    var preContent = dsBoardList.getValue(0, "BBSCTT_CN");
    var nextContent = vcEditer.getValue();
    
    console.log("nextContent ::: " + nextContent);
    console.log("nextContent.length ::: " + nextContent.length);
    
    // 답글 내용 최초 작성시 공백 제거
    var removeGapContent = "";
    var splitReplyContent = nextContent.split("&nbsp;");
    splitReplyContent.some(function(each){
        if (each.trim().length > 0) {
            removeGapContent += each;
        }
    });
    
    if (!util.validate(app, "ipbTitle2")) {
        return false;
    } else {
        if (vcboardTitleVal.trim().length == 0) {
            util.Msg.alert(app, "WRN-M001", "답글 제목", function() {
                vcBoardTitle.focus();
            }, "알림");
            return false;
        }
    }
    if (removeGapContent.length == 0) {
        util.Msg.alert(app, "WRN-M001", "답글 내용", null, "알림");
        return false;
    } else {
        if (nextContent != preContent) {
            console.log("답글 변경한다~~~");
            dsBoardList.setValue(0, "BBSCTT_CN", nextContent);
        }
    }
    if (!util.validate(app, "rdbSxdc")) return false;
    
    console.log("게시글(원글) 변경사항 Check ::: " + dsBoardList.isModified());
    console.log("답글 변경사항 Check ::: " + dsDtlReply.isModified());
    
    /*
     * 2023.04.14 : 작성
     * 공통적인 validation Check 후
     * 수정 페이지 ▷ 데이터셋 변경유무 확인
     * 등록 페이지 ▷ Pass
     * 이외 ▷ alert 호출
     * 2023.04.19 : 필요없다고 판단됨
     */
    if (msBrdDtlType == "UPDATE") {
        if (dsBoardList.isModified() || dsDtlReply.isModified()) {
            _isModified = true;
        }
    } else if (msBrdDtlType == "CREATE") {
        _isModified = true;
    } else {
        util.Msg.alert(app, "잘못된 접근입니다.");
        return false;
    }
    
    if (_isModified){
    	util.Msg.confirm(app, "CRM-M001", null, function() {
    	    util.Submit.send(app, "subDtlSave", function(pbSuccess) {
    	        if (msBrdDtlType == "CREATE") {
    	            var dmDtlParam = app.lookup("dmDtlParam");
    	            
    	            // 저장시 재조회를 위한 게시글 시퀀스값 저장
                    var subDtlSave = app.lookup("subDtlSave");         
                    var vaBbscttNo = subDtlSave.getMetadata("BBSCTT_ESNTAL_NO");
                    var vaBbscttType = subDtlSave.getMetadata("BBSCTT_TYPE_SE_CD");
                    
                    dmDtlParam.setValue("BBSCTT_ESNTAL_NO", vaBbscttNo);
                    dmDtlParam.setValue("BBSCTT_TYPE_SE_CD", vaBbscttType);
    	        }
    	        
                // CRUD에 따른 화면 구성 함수
                setDtlCrud("READ");
                
                // 게시글(원글) 및 답글 재조회
                doDtlList("save");
            });
    	}, null, "안내");
    } else {
        util.Msg.alert(app, "INF-M006");
    }
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    var btnRevise = e.control;
    
    // CRUD에 따른 화면 구성 함수
    setDtlCrud("UPDATE");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    
    var dsBoardList = app.lookup("dsBoardList");
    var dsDtlReply = app.lookup("dsDtlReply");
    
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];               // session 그룹권한구분코드 
    var loginId = util.Auth.getUserInfo(app, "USER_ID");            // session ID
    var boardFrstRegId = dsBoardList.getValue(0, "WRTR_ID");        // 원글(AYE100) 최초 작성자 ID
    var replyFrstRegId = dsDtlReply.getValue(0, "FRST_RGTR_ID");    // 답글(AYE120) 최초 작성자 ID
    
    console.log("userGroupAuthrt != 340 ::: " + (userGroupAuthrt != "340"));
    console.log("boardFrstRegId == loginId ::: " + (boardFrstRegId == loginId));
    console.log("replyFrstRegId == loginId ::: " + (replyFrstRegId == loginId));
    
    // 삭제 권한 ▷ 관리자(그룹권한구분코드 340 이외의 전부 해당)이거나 게시글 작성 또는 답글 작성자인 경우
    if(userGroupAuthrt != "340" || boardFrstRegId == loginId || replyFrstRegId == loginId) {
        util.Msg.confirm(app, "CRM-M002", null, function() {
            
            // 원글(AYE100) 데이터 삭제
            dsBoardList.deleteRow(0);
            
            // 답글(AYE120) 데이터 삭제
            if (dsDtlReply.getRowCount() != 0) {
                dsDtlReply.deleteRow(0);
            }
            
            // 서브미션 호출
            util.Submit.send(app, "subDtlSave", function(pbSuccess) {
                if (pbSuccess) {
                    // 목록창 전환
                    selectMdiListItem();
                }
            });
        });
    } else{
        util.Msg.alert(app, "삭제 권한이 없는 사용자 입니다.");
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    // CRUD에 따른 화면 구성 함수
    setDtlCrud("READ");
    
    // 게시글(원글) 및 답글 재조회
    doDtlList();
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;
    
    /*
     * CRUD에 따른 화면 구성 함수 
     * 2023.04.24 수정모드에서 '목록'버튼을 통해 목록으로 이동한다음 '등록'버튼을 클릭으로 상세페이지 로드시 Control 통제가 UPDATE로 되어 있어 Error 발생
     * ▷ 목록창으로 전환전에 Control 통제를 READ로 전환
     */
    setDtlCrud("READ");
    
    // 목록창 전환    
    selectMdiListItem();
}

// ------------------------------------------------------------------------------------------------------------------------------------
// CRUD Button 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------
