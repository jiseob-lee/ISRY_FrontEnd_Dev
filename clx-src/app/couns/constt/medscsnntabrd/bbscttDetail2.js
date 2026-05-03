/************************************************
 * @파일명 : bbscttDetail.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 26. 오후 4:17:35
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var msBrdDtlType = "READ";
//var oType = ""; // 연계상담게시판목록에서 넘겨받는 type
var oBbscttEsntalNo = "";
//var oReteEsntalNo = "";
//var oPsType = "";
var bbscrsYn = "N";

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var user = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 게시글상세 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    /*
     * subDtlList(서브미션)에서 게시글(원글) 데이터와 답글 데이터를 모두 가져오고 있다.
     * 중복되는 subSelectRespodDetail(서브미션) 삭제 - 2023.04.05     
     */
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            var dsBoardList = app.lookup("dsBoardList");
            var dsDtlReply = app.lookup("dsDtlReply");
            var dsCouns = app.lookup("dsCouns");
            var dmCouns = app.lookup("dmCouns");
            var vcDeleteBtn = app.lookup("btnDelete");
            var dsBoardNMUpdateButton = app.lookup("btn5");
            
            var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
            var asgnWorkDay = dsBoardList.getValue(0, "REG_DT");
            
            // 상담자할당 권한 ▷ 그룹권한구분코드 340(기관-담당자)아닌 경우만 권한 부여
            if (userGroupAuthrt != 340) {
                util.Control.setEnable(app, true, ["grpCnsltntAsgn"]);
            } else {
                util.Control.setEnable(app, false, ["grpCnsltntAsgn"]);
            }
            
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
            
            // 삭제 버튼 활성화 ▷ 기본적으로 게시글(원글) 삭제 불가능 / 답글이 존재하는 경우에만 버튼 활성화
            console.log("dsDtlReply ::: " + dsDtlReply.getRowCount());
            if (dsDtlReply.getRowCount() == 0) {
                vcDeleteBtn.enabled = false;
            } else {
                vcDeleteBtn.enabled = true;
            }
            
            // 게시글 제목 버튼 활성화 ▷ 기본적으로 게시글(원글) 수정 불가능 / 관리자 권한인 경우에만 버튼 활성화
            // 이후 200권한(시스템 총괄관리자) 제거하기 - 테스트용
            if (userGroupAuthrt == 310 || userGroupAuthrt == 320 || userGroupAuthrt == 200 ) {
                util.Control.setEnable(app, true, ["btn5"]);
            } else {
                util.Control.setEnable(app, false, ["btn5"]);
            }
        
            
            util.Control.redraw(app, "grpDetail");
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
    var voDmDtlParam = app.lookup("dmDtlParam");
    var vcListBtn = app.lookup("btnList");
    
    if (!poData.BBSCTT_ESNTAL_NO) {
        util.Msg.alert(app, "데이터가 존재하지 않습니다. 관리자에게 문의하세요.", null, function() {
            
            // 목록 페이지로 이동
            vcListBtn.click();
        }, "안내");
    } else {
        voDmDtlParam.build(poData);
        
        // CRUD에 따른 화면 구성 함수
        setDtlCrud(psType);
        
        // 공통 함수 호출 서브미션
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                // 처음 개발할때는 '등록' 기능이 있었으나, 현재는 없음('상세'만 사용중) - 2023.04.05
                if (psType == "BRDCREATE") {
                    voDsBrdDtlList.clear();
                    util.Control.reset(app, "cmnHtmlEditor1");
                    
                    voDsBrdDtlList.insertRowData(0, true, poData);
                    
                    util.Control.redraw(app, "grpBoardDtl");
                } else if (psType == "READ") {
                    doDtlList();
                } else {
                    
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
    
    // 아코디언에 있는 section 변수 선언
    var boardSection = app.lookup("acdDetail").getSection(0);
    var replySection = app.lookup("acdDetail").getSection(1);
    
    var vcGrpContCnLayout = app.lookup("grpContCn").getLayout(); //답글상세내용그룹
    
    //CRUD 권한에 따른 화면 구성
    if (psType == "READ") {
        
        // 원글 Control 통제
        util.Control.setEnable(app, true, ["grpCnsltntAsgn", "grpCrisisMng", "grpSupvCase"]);       // 상담원할당, 위기관리구분, 슈퍼비전
        util.Control.setEnable(app, false, ["cmnAutoHeightTextarea1"]);                             // 메모
        
        // 답글 Control 통제
        util.Control.setEnable(app, false, ["rdbSxdc", "cbgYngbgsStts", "grpLinkPrcs"]);            // 내담자 성별, 상담대상구분, 연계처리내역 
        util.Control.setEnable(app, false, ["cmbAcbg", "cmbGrade", "cmbGrdtn"]);                    // 내담자 학력
        util.Control.setEnable(app, false, ["cmbPetbc", "ipbPetbcCn"]);                             // 피상담자구분
        util.Control.setEnable(app, false, ["cmb14", "cmb15", "cmb16", "cmb17"]);                   // 문제상태 ComboBox
        util.Control.setReadOnly(app, true, ["grpProbmStts", "ipbReplyTitle"]);                     // 문제상태 Group, 답글제목
        
        // 답글 - 내용 Control (htmlSnippet & htmlEditor)
        vcGrpContCnLayout.setRowVisible(0, true);
        vcGrpContCnLayout.setRowVisible(1, false);
        
        // Floating Button
        // 좌측 하단 Button 통제
        util.Control.setVisible(app, true, ["btn15", "btn16"]);
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : true / 저장,취소 : false
        util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        
    } else if (psType == "UPDATE") {
        
        var dsBoardList = app.lookup("dsBoardList");
        var dsDtlReply = app.lookup("dsDtlReply");
        
        console.log("dsDtlReply.getRowCount() ::: " + dsDtlReply.getRowCount());
        console.log("dsBoardList.getValue(0, ACBG_SE_CD) ::: " + dsBoardList.getValue(0, "ACBG_SE_CD"));
        console.log("dsBoardList.getValue(0, PROBM_STTS_LCLAS_SE_CD) ::: " + dsBoardList.getValue(0, "PROBM_STTS_LCLAS_SE_CD"));
        
        // 답글 데이터 존재 안할때 ▷ 데이터셋 Insert
        if (dsDtlReply.getRowCount() == 0) {
            dsDtlReply.insertRow(0);
            dsDtlReply.setValue(0, "BBSCTT_ESNTAL_NO", dsBoardList.getValue(0, "BBSCTT_ESNTAL_NO"));
            dsDtlReply.setValue(0, "BBSCTT_TYPE_SE_CD", dsBoardList.getValue(0, "BBSCTT_TYPE_SE_CD"));
        }
        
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
        
        //답글//
        var vsSeltContVal = util.DataSet.getValue(app, "dsDtlReply", 0, "RETE_CN"); /* 답글내용  */
        var vcEditer = app.lookup("cmnHtmlEditor1");
        
        //렌더링 완료 후 동작(에디터 load 이후)
        if (vsSeltContVal != null && vsSeltContVal != "") {
            console.log("11111");
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal, false);
            });
        } else {
            console.log("22222");
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue("", false);
            });
        }
        
        //답글 - 내용 Control (htmlSnippet & htmlEditor)
        vcGrpContCnLayout.setRowVisible(0, false);
        vcGrpContCnLayout.setRowVisible(1, true);
        
        // 원글 Control 통제
        util.Control.setEnable(app, false, ["grpCnsltntAsgn", "grpCrisisMng", "grpSupvCase"]);      // 상담원할당, 위기관리구분, 슈퍼비전
        util.Control.setEnable(app, true, ["cmnAutoHeightTextarea1"]);                              // 메모
        
        // 답글 Control 통제
        util.Control.setEnable(app, true, ["rdbSxdc", "cmbAcbg", "cmbPetbc", "cbgYngbgsStts", "grpLinkPrcs"]);
        util.Control.setReadOnly(app, false, ["grpProbmStts", "ipbReplyTitle"]);
        
        // Floating Button
        // 좌측 하단 Button 통제
        util.Control.setVisible(app, false, ["btn15", "btn16"]);
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : false / 저장,취소 : true
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        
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
function onBodyLoad(e) {
    
    var vsDsBoardList = app.lookup("dsBoardList");
    
    console.log("연계상담게시판 voInitValue ::: " + app.getHostProperty("initValue"));
    
    // 연계 상담팝업에서 호출 하는 경우 처리
    if (app.getHostProperty("initValue") != null && app.getHostProperty("initValue") != "") {
        var voInitValue = app.getHostProperty("initValue");
        var dmDtlParam = app.lookup("dmDtlParam");
        
        console.log("initValue : ", voInitValue);
        
        if (voInitValue["type"] == "bbscrs") {
            bbscrsYn = "Y";
            
            oBbscttEsntalNo = voInitValue["BBSCTT_ESNTAL_NO"];
            dmDtlParam.setValue("BBSCTT_ESNTAL_NO", voInitValue["BBSCTT_ESNTAL_NO"]);
            dmDtlParam.setValue("BBSCTT_TYPE_SE_CD", voInitValue["BBSCTT_TYPE_SE_CD"]);
            
            util.Control.setVisible(app, false, "appheader");
            
            util.Control.setVisible(app, false, "grpBtns");
            util.Control.setVisible(app, false, "grpBtns2");
            
//            util.Control.setVisible(app, false, ["btnList", "btnRevise", "btnDelete", "btn4", "btnSave"]);
            
            setDtlData("READ", voInitValue);
        }
    }
}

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
    util.Submit.send(app, "subInsertCounselor", function(pbSuccess) {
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
        
        console.log("selectedDay ::: " + selectedDay);
        console.log("selectedConsttId ::: " + selectedConsttId);
        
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
// 위기관리 및 슈퍼비전 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "저장" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 위기관리등록 버튼
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    //    //위기관리 저장
    //    var crisis = app.lookup("cmbPetbc").value
    //    //console.log("FFFF CRISIS ===>"+crisis);
    //    
    //    if(crisis != null && crisis != ""){
    //        util.Msg.confirm(app, "CRM-M001", null, function() { 
    //        util.Submit.send(app, "subInsertCrisis", function(pbSuccess){
    //           if(pbSuccess){
    //                  doDtlList("save");
    //           }
    //     });         
    //    });   
    //  }  
    
    //    var idx = util.Grid.getIndex(app, "grdList1");
    //    var num = util.DataSet.getValue(app, "dsBoardList1", idx, "NUM");
    
    var initValue = {
        bbscttNo: util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
        bbscttCd: "05",
        clienaId: util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID"), // 내담자아이디
        clienaNm: util.DataSet.getValue(app, "dsBoardList", 0, "WRTR_NM_ENCPT") // 내담자명
        //        chroNo      :   util.DataSet.getValue(app, "dsBoardList", 0, "CHRO_NO"),
    };
    console.log(" initValue ===> " + initValue)
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvDetail", "연계 상담 보기", 940, 760, function() {
        doDtlList();
    }, initValue);
    
}

/*
 * "저장" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 사례선정 버튼
 */
function onBtn7Click(e) {
    var btn7 = e.control;
    
    var dsBoardList = app.lookup("dsBoardList");
    var supvCaseYN = dsBoardList.getValue(0, "SUPV_SLCTN_CASE_YN");
    
    if (supvCaseYN != "Y") {
        util.Msg.confirm(app, "슈퍼비전 사례로 선정하시겠습니까?", null, function() {
            dsBoardList.setValue(0, "SUPV_SLCTN_CASE_YN", "Y");
            
            // 서브미션 호출
            util.Submit.send(app, "subUpdateCase", function(pbSuccess) {
                if (pbSuccess) {
                    doDtlList("save");
                }
            });
        });
    } else {
        util.Msg.confirm(app, "이미 선정된 슈퍼비전 사례입니다. 취소하시겠습니까?", null, function() {
            dsBoardList.setValue(0, "SUPV_SLCTN_CASE_YN", "N");
            
            // 서브미션 호출
            util.Submit.send(app, "subUpdateCase", function(pbSuccess) {
                if (pbSuccess) {
                    doDtlList("save");
                }
            });
        });
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 위기관리 및 슈퍼비전 함수 End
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
// 좌측 하단 Button 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "설문결과" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e) {
    var btn15 = e.control;
    var initValue = {
        BBSCTT_ESNTAL_NO: util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO"),
        BBSCTT_TYPE_SE_CD: '05',
    }
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/counsScD2511", "설문결과", 940, 425, function( /*cpr.events.CUIEvent*/ e) {
        
    }, initValue);
}

/*
 * "메일발송" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e) {
    var btn18 = e.control;
    
    var data = "";
    
    var dsBoardList = app.lookup("dsBoardList").getRowData(0);
    var vaEmlAddr = dsBoardList.EML_ADDR_ENCPT;
    
    console.log("vaEmlAddr ::: " + vaEmlAddr);
    
    if (vaEmlAddr != null && vaEmlAddr != "") {
        data = {
            RECEIVER_EMAIL: dsBoardList.EML_ADDR_ENCPT,
            RECEIVER_FLNM: dsBoardList.WRTR_NM_ENCPT
        }
    }
    
    openlink_mail(data);
}

function openlink_mail(data) {
    // 메일전송여부 Update
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송", 1050, 820, function( /*cpr.events.CUIEvent*/ e) {
        
    }, data);
}

/*
 * "문자발송" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e) {
    var btn19 = e.control;
    
    var data = "";
    
    var dsBoardList = app.lookup("dsBoardList").getRowData(0);
    var vaMblTelno = dsBoardList.MBL_TELNO_ENCPT;
    
    console.log("vaMblTelno ::: " + vaMblTelno);
    
    if (vaMblTelno != null && vaMblTelno != "") {
        data = {
            RECEIVER_SMS: dsBoardList.MBL_TELNO_ENCPT.replace("-", ""),
            RECEIVER_FLNM: dsBoardList.WRTR_NM_ENCPT
//            CONTENTS : '[Web발신]\n' + '게시판 상담글에 대한 상담자의 답변이 도착하였습니다.\n' + '-청소년사이버상담센터-'
        }
    }
    
    openlink_sms(data);
}

function openlink_sms(data) {
    // 문자전송여부 Update
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송", 940, 760, function( /* cpr.events.CUIEvent */ e) {
        
    }, data);
}

/*
 * "연계의뢰" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click2(e) {
    var btn16 = e.control;
    
    var data = {
        type: "READ",
        LINK_BBSCTT_ESNTAL_NO: util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
        /* 게시글고유번호 */
        LINK_TYPE_SE_CD: "05",
        /* 게시글유형구분코드 */
        LINK_RETE_ESNTAL_NO: util.DataSet.getValue(app, "dsBoardList", 0, "RETE_ESNTAL_NO"),
        /* 답글고유번호 */
        LINK_USER_ID: util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID") /* 사용자 아이디 */
    }
    
    openlink(data);
}

function openlink(data) {
    var detailUrl = "app/itgcm/linkmng/outsd/linkTrprRqst";
    var detailTitle = "연계대상자의뢰등록";
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE",
                    "param": "01",
                    "linkBbscttEsntalNo": util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
                    "linkBbscttTypeCd": "05"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE",
                "param": "01",
                "linkBbscttEsntalNo": util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
                "linkBbscttTypeCd": "05"
            });
        }
    });
}

/*
 * "VOC로 옮기기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    var bbscttNo = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO");
    var bbscttNm = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_TTL_NM");
    var bbscttCn = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_CN");
    var emlAdd = util.DataSet.getValue(app, "dsBoardList", 0, "EML_ADDR_ENCPT");
    
    util.DataMap.setValue(app, "dmInsertVoc", "BBSCTT_ESNTAL_NO", bbscttNo);
    util.DataMap.setValue(app, "dmInsertVoc", "BBSCTT_TTL_NM", bbscttNm);
    util.DataMap.setValue(app, "dmInsertVoc", "BBSCTT_CN", bbscttCn);
    util.DataMap.setValue(app, "dmInsertVoc", "EML_ADDR_ENCPT", emlAdd);
    util.DataMap.setValue(app, "dmInsertVoc", "BOARD_TYPE", "0");
    //    util.DataMap.setValue(app, "dmInsertVoc", "BOARD_TYPE", "1");
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        util.Submit.send(app, "subInsertVoc", function() {
            
        });
    });
    
}

/*
 * "상담이력" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsList", "연계상담 게시판", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
    });
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 좌측 하단 Button 함수 End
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
    
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
    var checkYN = false;
    var replyCheckYN = false;
    
    /*
     * validation Check
     * 1. 내담자 성별 - AYE100 ok
     * 2. 답글 제목 - AYE120 ok
     * 3. 답글 내용 - AYE120 ok  
     * 4. 게시글에 있는 메모 작성 or 변경 여부 체크 ok
     */
    
    var dsBoardList = app.lookup("dsBoardList");
    var dsDtlReply = app.lookup("dsDtlReply");
    var vcReplyTitle = app.lookup("ipbReplyTitle");
    var vcHtmlEditor = app.lookup("cmnHtmlEditor1");
    
    var preMemoCn = dsBoardList.getOriginalValue(0, "MEMO_NM");
    var nextMemoCn = app.lookup("cmnAutoHeightTextarea1").value;
    
    console.log("preMemoCn ::: " + preMemoCn);
    console.log("nextMemoCn ::: " + nextMemoCn);
    
    var preReplyTitleVal = dsDtlReply.getOriginalValue(0, "RETE_TTL_NM");
    var nextReplyTitleVal = vcReplyTitle.value;
    
    var preReplyContent = dsDtlReply.getValue(0, "RETE_CN");
    var nextReplyContent = vcHtmlEditor.getValue();
    
    console.log("nextReplyContent ::: " + nextReplyContent);
    console.log("nextReplyContent.length ::: " + nextReplyContent.length);
    
    // 답글 내용 최초 작성시 공백 제거
    var removeGapContent = "";
    var splitReplyContent = nextReplyContent.split("&nbsp;");
    splitReplyContent.some(function(each){
        if (each.trim().length > 0) {
            removeGapContent += each;
        }
    });
    
    if (!checkYN) {
        if (nextReplyTitleVal != preReplyTitleVal) {
            checkYN = true;
        }
        
        if (nextReplyContent != preReplyContent) {
            checkYN = true;
        }
    }
    
    if (checkYN) {
        if (!util.validate(app, "rdbSxdc")) return false;
        if (!util.validate(app, "ipbReplyTitle")) {
            return false;
        } else {
            if (nextReplyTitleVal.trim().length == 0) {
                util.Msg.alert(app, "WRN-M001", "답글 제목", function() {
                    vcReplyTitle.focus();
                }, "알림");
                return false;
            }
        }
        if (removeGapContent.length == 0) {
            util.Msg.alert(app, "WRN-M001", "답글 내용", null, "알림");
            return false;
        } else {
            if (nextReplyContent != preReplyContent) {
                console.log("답글 변경한다~~~");
                dsDtlReply.setValue(0, "RETE_CN", nextReplyContent);
            }
        }
        
        replyCheckYN = true;
    }
    
    console.log("게시글(원글) 변경사항 Check ::: " + dsBoardList.isModified());
    console.log("답글 변경사항 Check ::: " + dsDtlReply.isModified());
    console.log("답글 변경사항 Check ::: " + replyCheckYN);
    
    if (dsBoardList.isModified() || replyCheckYN) {
        util.Msg.confirm(app, "CRM-M001", null, function() {
            // 메모 저장
            if (nextMemoCn.trim().length > 0) {
                if (nextMemoCn.trim() != preMemoCn) {
                    console.log("메모 저장한다~~~");
                    util.Submit.send(app, "subInsertMemo", function(pbSuccess) {
                        
                    });
                }
            }
            
            util.Submit.send(app, "subProcessSecreNtabrdDtl", function(pbSuccess) {
                if (pbSuccess) {
                    
                    // CRUD에 따른 화면 구성 함수
                    setDtlCrud("READ");
                    
                    // 게시글(원글) 및 답글 재조회
                    doDtlList();
                }
            });
        }, null, "안내");
    } else {
        util.Msg.alert(app, "INF-M006", null, function() {
            
        }, "알림");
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
    
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];                       // session 그룹권한구분코드
    var loginId = util.Auth.getUserInfo(app, "USER_ID");                    // session ID
    var frstRegId = app.lookup("dsDtlReply").getValue(0, "FRST_RGTR_ID");   // 답글 - 작성자 ID
    
    // 삭제 권한 ▷ 관리자(그룹권한구분코드 340 이외의 전부 해당)이거나 답글 작성자인 경우
    if(userGroupAuthrt != "340" || frstRegId == loginId){
        
        util.Msg.confirm(app, "CRM-M002", null, function() {
            
            // 답글(AYE120) 데이터 삭제
            util.DataSet.deleteRow(app, "dsDtlReply", 0);
            
            // 서브미션 호출
            util.Submit.send(app, "subProcessSecreNtabrdDtl", function(pbSuccess) {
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
function onBtnRestoreClick(e) {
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
    
    // 목록창 전환    
    selectMdiListItem();
}
// ------------------------------------------------------------------------------------------------------------------------------------
// CRUD Button 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------


/*
 * 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * btn5 : 제목 수정 버튼
 */
function onBtn5Click(e){
    var btn5 = e.control;
    
    var initValue = {
    BBSCTT_TTL_NM: util.DataSet.getValue(app, "dsBoardList", 0,"BBSCTT_TTL_NM"), 
    BBSCTT_ESNTAL_NO : util.DataSet.getValue(app, "dsBoardList", 0,"BBSCTT_ESNTAL_NO"),
    BBSCTT_TYPE_SE_CD : util.DataSet.getValue(app, "dsBoardList", 0,"BBSCTT_TYPE_SE_CD"),
    }
    
     util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbscttPopup2", "게시글 제목 수정", 800, 150, function( /*cpr.events.CUIEvent*/ e) {
        
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        if(returnValue != null){
            if(returnValue.complete == "Y"){
                doDtlList("save");
            }
        }
    
    }, initValue);
}

