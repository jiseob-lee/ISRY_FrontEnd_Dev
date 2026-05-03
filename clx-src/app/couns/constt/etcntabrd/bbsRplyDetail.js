/************************************************
 * @파일명 : bbsRplyDetail.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 29. 오전 8:45:08
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-07
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var mbIsSaveRply = false; // 저장여부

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
            
            var dsBoardList = app.lookup("dsBoardList");
            var vaBoardDelYN = dsBoardList.getValue(0, "DEL_YN");
            
            var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
            
            if (vaBoardDelYN == "Y") {
                util.Control.setEnable(app, false, ["btnRevise"]);
                util.Control.setEnable(app, false, ["btnDelete"]);
            } else {
                if (userGroupAuthrt != 340) {
                    util.Control.setEnable(app, true, ["btnDelete"]);
                } else {
                    util.Control.setEnable(app, false, ["btnDelete"]);
                }
                util.Control.setEnable(app, true, ["btnRevise"]);
            }
            
            app.lookup("grpBoardDtl").redraw();
            
            doRplyList();
        }
    });
};

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doSave(psStatus) {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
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
                var vnBbsENo = app.lookup("subSave").getMetadata("BBSCTT_ESNTAL_NO");
                util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                
                if (ValueUtil.isNull(vnBbsENo)) {
                    vnBbsENo = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO");
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                }
                
                console.log("vnBbsENo ::" + vnBbsENo);
                doDtlList("save");
            }
            
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doRplySave(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subRplySave", function(pbSuccess) {
        
        if (pbSuccess) {
            var vnBbsRplyNo = app.lookup("subRplySave").getMetadata("CMNT_ESNTAL_NO");
            util.DataMap.setValue(app, "dmRplyParam", "CMNT_ESNTAL_NO", vnBbsRplyNo);
            app.lookup("txa1").value = "";
            doRplyList();
        }
        
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsBrdDtlList = app.lookup("dsBoardList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    var vcListBtn = app.lookup("btnList");
    
    if (!poData.BBSCTT_ESNTAL_NO) {
        util.Msg.alert(app, "데이터가 존재하지 않습니다. 관리자에게 문의하세요", null, function() {
            
            // 목록창 전환    
            selectMdiListItem();
        }, "안내");
    } else {
        voDmDtlParma.build(poData);
        
        // CRUD에 따른 화면 구성 함수
        setDtlCrud(psType);
        
        // 공통 함수 호출 서브미션
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                if (psType == "CREATE") {
                    // 신규 생성여부(재조회시 조회수 카운트 제어용)
                    util.DataMap.setValue(app, "dmDtlParam", "strCreateYn", "Y");
                    
                    // 신규 등록일 경우 댓글 항목 숨김처리
                    util.Control.setVisible(app, false, "grpComment");
                    
                    voDsBrdDtlList.clear();
                    voDsBrdDtlList.insertRowData(0, true, poData);
                    
                } else if (psType == "READ") {
                    // 신규 등록일 경우 댓글 항목 숨김처리
                    util.Control.setVisible(app, true, "grpComment");
                    
                    // 댓글가져오기
                    var rplyNo = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
                    util.DataMap.setValue(app, "dmRplyParam", "BBSCTT_ESNTAL_NO", rplyNo);
                    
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
    var vcGrpCont = app.lookup("grpContNm2");
    
    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
        
    if (psType == "READ") {
        
        // 원글 Control 통제
        util.Control.setEnable(app, false, ["rdbSxdc", "cbgYngbgsStts", "grpLinkPrcs"]);            // 내담자 성별, 상담대상구분, 연계처리내역 
        util.Control.setEnable(app, false, ["cmbAcbg", "cmbGrade", "cmbGrdtn"]);                    // 내담자 학력
        util.Control.setEnable(app, false, ["cmbPetbc", "ipbPetbcCn"]);                             // 피상담자구분
        util.Control.setEnable(app, false, ["cmb14", "cmb15", "cmb16", "cmb17"]);                   // 문제상태 ComboBox
        util.Control.setReadOnly(app, true, ["grpProbmStts", "ipb1", "ipb2"]);                      // 문제상태 Group
        
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
                                           
        
        // 댓글 작성 통제
        util.Control.setVisible(app, true, "grpInsertCmnt");
        
        // Floating Button
        // 좌측 하단 Button 통제
        util.Control.setVisible(app, true, "cmnscreenprintbtn1");
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : true / 저장,취소 : false
        util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        
        app.lookup("txa1").value = "";
        
    } else if (psType == "UPDATE") {
        
        var dsBoardList = app.lookup("dsBoardList");
        var vcSetValue = app.lookup("hsptCont").value;
        var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
        
        if (userGroupAuthrt == 310 || userGroupAuthrt == 320 || userGroupAuthrt == 200 ){
            // cmnHtmlEditor 사용시 필요한 부분             
            var vcEditer = app.lookup("cmnHtmlEditor");
             
            vcGrpCont.getLayout().setRowVisible(0, false);
            vcGrpCont.getLayout().setRowVisible(1, true);
        }
         
         // 렌더링 완료 후 동작(에디터 load 이후)
         cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
            vcEditer.setValue(vcSetValue);
         });
        
        // 내담자 학력 Enabled 처리
        if (dsBoardList.getValue(0, "ACBG_SE_CD") != "") {
            cmbAcbgSelectionChange("UPDATE");
            cmbGradeSelectionChange("UPDATE");
        }
        
        // 피상담자구분 Enabled 처리
        if (dsBoardList.getValue(0, "REAL_CONSTT_SE_CD") != ""){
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
        
        // 원글 Control 통제
        util.Control.setEnable(app, true, ["rdbSxdc", "cmbAcbg", "cmbPetbc", "cbgYngbgsStts", "grpLinkPrcs"]);
        util.Control.setReadOnly(app, false, ["grpProbmStts", "ipbReplyTitle"]);
        if (userGroupAuthrt == 310 || userGroupAuthrt == 320 || userGroupAuthrt == 200 ){
            util.Control.setReadOnly(app, false, ["ipb1", "ipb2"]);
        }
        
        // 댓글 작성 통제
        util.Control.setVisible(app, false, "grpInsertCmnt");
        
        // Floating Button
        // 좌측 하단 Button 통제
        util.Control.setVisible(app, false, "cmnscreenprintbtn1");
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : false / 저장,취소 : true
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        
    } else if (psType == "CREATE") {
        console.log("등록입니다.~~~");
        
        /*
         * // cmnHtmlEditor 사용시 필요한 부분             
         * var vcEditer = app.lookup("cmnHtmlEditor");
         * 
         * vcGrpCont.getLayout().setRowVisible(0, false);
         * vcGrpCont.getLayout().setRowVisible(1, true);
         * 
         * // 렌더링 완료 후 동작(에디터 load 이후)
         * cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
         *     vcEditer.setValue(" ");
         * });
         */
    }
    
    util.Control.redraw(app, "grpBoardDtl");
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
// 댓글 관련 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doRplyList(psStatus) {
    
    var grp = app.lookup("grpCmntList");
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
    var userId = user["USER_ID"];
    
    grp.getChildren().forEach(function(ctrl) {
        if (ctrl.type != "udc.com.comFormTitle") {
            grp.removeChild(ctrl, true);
        }
    });
    
    //조회 서브미션 호출
    util.Submit.send(app, "subRplyList", function(pbSuccess) {
        if (pbSuccess) {
            var dsRplyList = app.lookup("dsRplyList");
            var count = dsRplyList.getRowDataRanged().length;
            var container = app.lookup("grpCmntList");
            
            if (count == 0) {
                var vcOptNonCmt = new cpr.controls.Output("optNonCmt");
                vcOptNonCmt.value = "작성된 댓글이 없습니다.";
                vcOptNonCmt.style.css({
                    "text-align": "center"
                });
                container.addChild(vcOptNonCmt, {
                    "width": "100px",
                    "height": "25px"
                });
            } else {
                for (var i = 0; i < count; i++) {
                    var group_9 = new cpr.controls.Container("grp4" + i);
                    group_9.style.setClasses(["form-box"]);
                    group_9.style.css("border-top", "1px solid #dddddd");
                    
                    // Layout
                    var formLayout_3 = new cpr.controls.layouts.FormLayout();
                    formLayout_3.scrollable = false;
                    formLayout_3.topMargin = "4px";
                    formLayout_3.rightMargin = "5px";
                    formLayout_3.bottomMargin = "4px";
                    formLayout_3.leftMargin = "5px";
                    formLayout_3.horizontalSpacing = "10px";
                    formLayout_3.verticalSpacing = "8px";
                    formLayout_3.horizontalSeparatorWidth = 1;
                    formLayout_3.verticalSeparatorWidth = 1;
                    formLayout_3.setColumns(["120px", "1fr", "80px"]);
                    formLayout_3.setColumnAutoSizing(0, true);
                    formLayout_3.setUseColumnShade(0, true);
                    formLayout_3.setRows(["100px"]);
                    formLayout_3.setRowAutoSizing(0, true);
                    group_9.setLayout(formLayout_3);
                    container.addChild(group_9, {
                        "autoSize": "none",
                        "width": "1260px",
                        "height": "1fr"
                    });
                    
                    // 댓글 템플릿 작성자 출력항목 설정
                    var vsCmntWriterInfo = "";
                    
                    var vsWriterNm = dsRplyList.getValue(i, "WRTR_NM_ENCPT");
                    var vsDay = dsRplyList.getValue(i, "FRST_REG_YMD");
                    var vsTime = dsRplyList.getValue(i, "FRST_REG_TIME");
                    var WrtId = dsRplyList.getValue(i, "FRST_RGTR_ID");
                    
                    var output_11 = new cpr.controls.Output("opt3" + i);
                    output_11.value = vsWriterNm + "\r\n" + vsDay + "\r\n" + vsTime;
                    output_11.style.addClass("label");
                    output_11.style.css({
                        "text-align": "center",
                        "padding": "0px"
                    });
                    group_9.addChild(output_11, {
                        "colIndex": 0,
                        "rowIndex": 0
                    });
                    //                    var textArea_2 = new cpr.controls.TextArea("txa2"+i);
                    //                    textArea_2.readOnly = true;
                    //                    textArea_2.lengthUnit = "utf8";
                    //                    textArea_2.maxLength = 600;
                    //                    textArea_2.style.css({
                    //                        "border-right-style" : "none",
                    //                        "border-left-style" : "none",
                    //                        "border-bottom-style" : "none",
                    //                        "border-top-style" : "none"
                    //                    });
                    var textArea_2 = new udc.cmn.cmnAutoHeightTextArea("txa2" + i);
                    textArea_2.readOnly = true;
                    textArea_2.maxLength = 63000;
                    textArea_2.style.css({
                        "border-right-style": "none",
                        "border-left-style": "none",
                        "border-bottom-style": "none",
                        "border-top-style": "none"
                    });
//                    textArea_2.bind("value").toDataSet(app.lookup("dsRplyList"), "CMNT_CN", i);
                    textArea_2.value = app.lookup("dsRplyList").getValue(i, "CMNT_CN");
                    group_9.addChild(textArea_2, {
                        "colIndex": 1,
                        "rowIndex": 0
                        //,
                        //"colSpan": 1,
                        //"rowSpan": 1
                    });
                    
                    var group_10 = new cpr.controls.Container("grp5" + i);
                    // Layout
                    var formLayout_4 = new cpr.controls.layouts.FormLayout();
                    formLayout_4.scrollable = false;
                    formLayout_4.setColumns(["1fr"]);
                    formLayout_4.setRows(["1fr", "28px", "28px", "1fr"]);
                    group_10.setLayout(formLayout_4);
                    group_9.addChild(group_10, {
                        "colIndex": 2,
                        "rowIndex": 0
                    });
                    
                    var button_3 = new cpr.controls.Button("btnDelete2" + i);
                    button_3.value = "삭제";
                    button_3.userData("idx", i);
                    button_3.userData("tx", textArea_2.id);
                    button_3.userData("btnDeleteId", button_3.id);
                    button_3.userData("rgtrid", app.lookup("dsRplyList").getValue(i, "FRST_RGTR_ID"));
                    button_3.userData("boardSeq", app.lookup("dsRplyList").getValue(i, "BBSCTT_ESNTAL_NO"));
                    button_3.userData("rplySeq", app.lookup("dsRplyList").getValue(i, "CMNT_ESNTAL_NO"));
                    button_3.iconAlign = "left";
                    button_3.style.setClasses(["btn-gray"]);
                    if (typeof onBtnCmntDelClick == "function") {
                        
                        button_3.addEventListener("click", onBtnCmntDelClick);
                    }
                    group_10.addChild(button_3, {
                        "colIndex": 0,
                        "rowIndex": 2,
                        "horizontalAlign": "center",
                        "width": 60
                    });
                    
                    var button_2 = new cpr.controls.Button("btnRevise2" + i);
                    button_2.value = "수정";
                    button_2.userData("idx", i);
                    button_2.userData("tx", textArea_2.id);
                    button_2.userData("revise2", button_2.id);
                    button_2.userData("rgtrid", app.lookup("dsRplyList").getValue(i, "FRST_RGTR_ID"));
                    button_2.userData("boardSeq", app.lookup("dsRplyList").getValue(i, "BBSCTT_ESNTAL_NO"));
                    button_2.userData("rplySeq", app.lookup("dsRplyList").getValue(i, "CMNT_ESNTAL_NO"));
                    button_2.style.setClasses(["btn-primary"]);
                    if (typeof onBtnCmntRevClick == "function") {
                        button_2.addEventListener("click", onBtnCmntRevClick);
                    }
                    group_10.addChild(button_2, {
                        "colIndex": 0,
                        "rowIndex": 1,
                        "horizontalAlign": "center",
                        "width": 60,
                        "height": 25
                    });
                    
                    
                    // 수정 / 삭제 권한 ▷ 관리자(그룹권한구분코드 340 이외의 전부 해당)이거나 댓글 작성자인 경우
                    if (userGroupAuthrt != '340' || WrtId == userId) {
                        button_2.enabled = true;
                        button_3.enabled = true;
                    } else {
                        button_2.enabled = false;
                        button_3.enabled = false;
                    }
                } //END
            }
        }
    });
};

/*
 * "댓글 등록" 버튼(btnComtSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnComtSaveClick(e) {
    var btnComtSave = e.control;
    
    var vcRplyTxa = app.lookup("txa1");
    var rplyContent = vcRplyTxa.value;
    
    if (rplyContent.length == 0 || rplyContent.trim() == "") {
        
        util.Msg.alert(app, "내용을 입력해주세요", null, function() {
            vcRplyTxa.focus();
        });
        
    } else {
        var voDsRplyList = app.lookup("dsRplyList");
        var dmDtlParam = app.lookup("dmDtlParam");
        
        var rplyData = {
            "BBSCTT_ESNTAL_NO": dmDtlParam.getValue("BBSCTT_ESNTAL_NO"),
            "BBSCTT_TYPE_SE_CD": dmDtlParam.getValue("BBSCTT_TYPE_SE_CD"),
            "CMNT_CN": rplyContent,
            "WRTR_NM_ENCPT": user["USER_NM"]
        }
        
        voDsRplyList.insertRowData(0, false, rplyData);
        
        doRplySave();
        
        /*
         * var voRplyParam = app.lookup("dmRplyParam");
         * 
         * var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
         * var bbsNo = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
         * voRplyParam.setValue("WRTR_NM_ENCPT", voUserNm);
         * voRplyParam.setValue("BBSCTT_ESNTAL_NO", bbsNo);
         * 
         * voDsRplyList.clear();
         * voDsRplyList.insertRowData(0, true, voRplyParam.getDatas());
         * 
         * util.DataSet.setValue(app, "dsRplyList", 0, "CMNT_CN", rplyContent);
         * 
         * console.log("ds::" + util.DataSet.getValue(app, "dsRplyList", 0, "BBSCTT_ESNTAL_NO"));
         */
    }
    
}

/*
 * "저장" / "수정" 버튼(btnCmntRev)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCmntRevClick(e) { //댓글수정클릭
    var btnCmntRev = e.control;
    
    var idx = btnCmntRev.userData("idx");
    var txaId = btnCmntRev.userData("tx");
    
    var vcRplyTxa = app.lookup(txaId);
    
    var revise_BtnId = btnCmntRev.userData("revise2");
    var delete_BtnId = app.lookup("btnDelete2" + idx).id;
    
    if (btnCmntRev.value == "저장") {
        var rplyCn = vcRplyTxa.value;
        
        if (rplyCn.length == 0 || rplyCn.trim() == "") {
            
            util.Msg.alert(app, "내용을 입력해주세요", null, function() {
                vcRplyTxa.focus();
            });
        
        } else {
            
            util.DataSet.setValue(app, "dsRplyList", idx, "CMNT_CN", rplyCn);
            
            // 저장 서브미션 호출
            util.Submit.send(app, "subRplySave", function(pbSuccess) {
                if (pbSuccess) {
                    
                    util.Control.setReadOnly(app, true, txaId);
                    
                    util.Control.setValue(app, revise_BtnId, "수정");
                    util.Control.setValue(app, delete_BtnId, "삭제");
                    
                    doRplyList();
                }
            });
        }
    } else if (btnCmntRev.value == "수정") {
        
        util.Control.setReadOnly(app, false, txaId);
        
        util.Control.setValue(app, revise_BtnId, "저장");
        util.Control.setValue(app, delete_BtnId, "취소");
        
        util.Control.setFocus(app, txaId);
    }
}

/*
 * "삭제" / "취소" 버튼(btnCmntDel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCmntDelClick(e) { //댓글삭제클릭
    var btnCmntDel = e.control;
    
    var idx = btnCmntDel.userData("idx");
    var txaId = btnCmntDel.userData("tx");
    
    var dsRplyList = app.lookup("dsRplyList");
    var vcRplyTxa = app.lookup(txaId);
    
    var revise_BtnId = app.lookup("btnRevise2" + idx).id;
    var delete_BtnId = btnCmntDel.userData("btnDeleteId");
    
    if (btnCmntDel.value == "삭제") {
        
        util.Msg.confirm(app, "CRM-M002", null, function() {
            
            util.DataSet.deleteRow(app, "dsRplyList", idx);
            
            util.Submit.send(app, "subRplySave", function(pbSuccess) {
                if (pbSuccess) {
                    doRplyList();
                }
            });
        });
    } else if (btnCmntDel.value == "취소") {
        
        dsRplyList.revertRow(idx);
        
        vcRplyTxa.value = dsRplyList.getValue(idx, "CMNT_CN");
        
        util.Control.setReadOnly(app, true, txaId);
        
        util.Control.setValue(app, revise_BtnId, "수정");
        util.Control.setValue(app, delete_BtnId, "삭제");
    }
    
    app.lookup("grpCmntList").redraw();
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 댓글 관련 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 게시글 CRUD Button 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    var vcEditer = app.lookup("cmnHtmlEditor");
    var dsBoardList = app.lookup("dsBoardList");
    
    dsBoardList.setValue(0, "BBSCTT_CN", vcEditer.getValue());
    
    console.log(dsBoardList);
    
    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    // 변경사항이 있을때 저장 작업
    if (util.FreeForm.isModified(app, "grpBoardDtl")) {
        
        util.Msg.confirm(app, "CRM-M001", null, function() {
            util.Submit.send(app, "subSave", function(pbSuccess) {
                if (pbSuccess) {
                    // 저장시 재조회를 위한 게시글 시퀀스값 저장            
                    var vnBbsENo = app.lookup("subSave").getMetadata("BBSCTT_ESNTAL_NO");
                    util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                    
                    if (ValueUtil.isNull(vnBbsENo)) {
                        vnBbsENo = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO");
                        util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
                    }
                    
                    // CRUD에 따른 화면 구성 함수
                    setDtlCrud("READ");
                    
                    // 게시글(원글) 및 답글 재조회
                    doDtlList();
                }
            });
        }, null, "안내");
    
    // 변경사항이 없을때 알림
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
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        // 원글(AYE100) 데이터 삭제
        util.DataSet.deleteRow(app, "dsBoardList", 0);
        
        // 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                
                // 목록창 전환
                selectMdiListItem();
            }
        });
    });
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    
    var hostApp = app.getHostAppInstance();
    var voDsBrdDtlList = app.lookup("dsBoardList");
    
    var vnRowState = voDsBrdDtlList.getRowState(0);
    
    // TODO 취소 유효성 처리
    var vbIsModified = false;
    var vsEditVal = app.lookup("cmnHtmlEditor").getValue();
    
    if (vnRowState == 2) { // 신규등록
        
        if (!ValueUtil.isNull(vsEditVal)) { // 내용 체크
            vbIsModified = true;
        } 
        
        if (vbIsModified) {
            // 신규등록 화면에서 취소시 화면전환
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                voDsBrdDtlList.revert();
                selectMdiListItem();
            });
        } else {
            selectMdiListItem();
        }
        
    } else {
        
        if (voDsBrdDtlList.isModified()) {
            vbIsModified = true;
        } 
        
        if (vbIsModified) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                // 데이터 셋 초기값 전환
                voDsBrdDtlList.revert();
                
                util.Control.redraw(app, "grpBoardDtl");
                
                setDtlCrud("READ");
            });
        } else {
            setDtlCrud("READ");
        }
        
    }
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;
    
    // 목록창 전환    
    selectMdiListItem();
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 게시글 CRUD Button 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------