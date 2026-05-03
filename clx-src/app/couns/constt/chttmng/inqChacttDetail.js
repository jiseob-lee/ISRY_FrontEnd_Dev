/************************************************
 * @파일명 : clienaMnlaDtl.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 13. 오후 5:36:25
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-02
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var msBrdDtlType = "READ";
var oType = ""; // 연계상담게시판목록에서 넘겨받는 type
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
            
            util.Control.redraw(app, "grpData");
        }
    });
};

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    console.log("TEST111");
    
    var voDsBrdDtlList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    var vcListBtn = app.lookup("btnList2");
    
    if (!poData.CHRO_NO) {
        util.Msg.alert(app, "데이터가 존재하지 않습니다. 관리자에게 문의하세요.", null, function() {
            
            // 목록 페이지로 이동
            vcListBtn.click();
        }, "안내");
    } else {
        voDmDtlParam.build(poData);
        
        // CRUD에 따른 화면 구성 함수
        setDtlCrud(psType);
        
        // 공통 함수 호출 서브미션
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if (pbSuccess) {
                
                // psType에 따른 처리 부분 하지만, 채팅이력은 'READ'만 존재
                doDtlList();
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
    
    console.log("TEST222");

    msBrdDtlType = psType;
    
    if(app.lookup("dmDtlParam").getValue("TYPE") != "bbscrs"){ // 2022.11.10 이태호 추가
    
        // CRUD 권한에 따른 화면 구성
        if(psType == "READ"){        
            
            // 원글 Control 통제
            util.Control.setEnable(app, true, ["grpSpclaMngTrgt", "grpCrisisMng", "grpSupvCase"]);                                    // 특별관리대상, 위기관리구분, 슈퍼비전
            util.Control.setEnable(app, false, ["ipbMemoNm"]);                                                                        // 메모
            
            // 추가입력사항 Control 통제
            util.Control.setEnable(app, false, ["rdbSxdc", "cbgYngbgsStts", "grpLinkPrcs"]);                                          // 내담자 성별, 상담대상구분, 연계처리내역
            util.Control.setEnable(app, false, ["cmbAcbg", "cmbGrade", "cmbGrdtn"]);                                                  // 내담자 학력
            util.Control.setEnable(app, false, ["cmbPetbc", "ipbPetbcCn"]);                                                           // 피상담자구분
            util.Control.setEnable(app, false, ["cmbProbmSttsMlsfc", "cmbProbmSttsSclas", "cmbProbmCasLclas", "cmbProbmCasSclas"]);   // 문제상태 ComboBox
            util.Control.setReadOnly(app, true, ["grpProbmStts"]);                                                                    // 문제상태 Group
            
            // Floating Button
            // 좌측 하단 Button 통제
            util.Control.setVisible(app, true, ["btn2", "btn4", "btn3", "btn10"]);
            
            // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : true / 저장,취소 : false
            util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
            
        }else if (psType == "UPDATE") {
            
            var dsBoardList = app.lookup("dsBoardList");
            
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
            
            // 원글 Control 통제
            util.Control.setEnable(app, false, ["grpSpclaMngTrgt", "grpCrisisMng", "grpSupvCase"]);                     // 특별관리대상, 위기관리구분, 슈퍼비전
            util.Control.setEnable(app, true, ["ipbMemoNm"]);                                                           // 메모
            
            // 추가입력사항 Control 통제
            util.Control.setEnable(app, true, ["rdbSxdc", "cmbAcbg", "cmbPetbc", "cbgYngbgsStts", "grpLinkPrcs"]);      // 내담자 성별, 학력, 피상담자구분, 상담대상구분, 연계처리내역
            util.Control.setReadOnly(app, false, ["grpProbmStts"]);                                                     // 문제상태 Group
            
            // Floating Button
            // 좌측 하단 Button 통제
            util.Control.setVisible(app, false, ["btn2", "btn4", "btn3", "btn10"]);
            
            // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : false / 저장,취소 : true
            util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
            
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
function onBodyLoad(e){
    
    console.log("TEST333");
    
//    var voInitValue = app.getHostProperty("initValue");
//    console.log("voInitValue : ", voInitValue);
//
//    if(voInitValue.ChroNo != null && voInitValue.ChroNo != undefined){
//        app.lookup("dmDtlParam").setValue("CHRO_NO", voInitValue.ChroNo);
//        if(voInitValue.type == "bbscrs"){  //연계상담게시판에서 조회할때
//            
//            util.Control.setVisible(app, false, ["grpFltBtns2", "grp2", "grpLinkPrcs"]);
//            
//        }
//        doDtlList();
//    }
    // 2022.11.09 이태호    
    var voInitValue = app.getHostProperty("initValue");
    
    console.log("연계상담게시판 voInitValue ::: " + voInitValue);
    
    //console.log("voInitValue :", voInitValue);        
    if (voInitValue != null && voInitValue != "") {
        
        var dmDtlParam = app.lookup("dmDtlParam");    
        dmDtlParam.setValue("CHRO_NO", voInitValue["CHRO_NO"]);
        
        // 연계 상담 게시판 -> 채팅 탭에서 호출 한 경우
        if(voInitValue["type"] == "bbscrs") {

            // 일부 버튼 숨김처리
            //util.Control.setVisible(app, true, "btnClose");       
//            util.Control.setVisible(app, false, "btnSave");    // 저장  
//            util.Control.setVisible(app, false, "btnRevise");   // 수정           
//            util.Control.setVisible(app, false, "btnDelete");   // 삭제        
//            util.Control.setVisible(app, false, "btnList2");    // 목록
//            util.Control.setVisible(app, false, "btn10");       // 센터의뢰 
//            util.Control.setVisible(app, false, "btn11");       // 슈퍼바이저 긴급게입
//            util.Control.setVisible(app, false, "btnCrisis");    // 위기관리등록 버튼
            //util.Control.setVisible(app, false, "btnSpcla");        // 특별관리등록 버튼
            
            util.Control.setVisible(app, false, "appheader");
            
            util.Control.setVisible(app, false, "grpLeftBtns");
            util.Control.setVisible(app, false, "grpRightBtns");
            
            // 입력 내용 전체 읽기전용처리
            util.Control.setReadOnly(app, true, ["grp2"]);      
            
            oType = voInitValue["type"];
            //console.log("oType :::::::::::::" + oType);
            dmDtlParam.setValue("TYPE", oType);
              
            setDtlData("READ", voInitValue);  
        } 
    }
    
           
}

// ------------------------------------------------------------------------------------------------------------------------------------
// 특별관리대상, 위기관리 및 슈퍼비전 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "특별관리등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;            
    var data= app.lookup("dsBoardList").getRow(0).getRowData();
    var initValue={
        data            : data 
        , chattYn       : true
    };
    
    util.Dialog.open(app, "app/couns/constt/chttmng/inqSpclaDetail", "특별관리 대상자 등록", 1400, 760, function(e){
        var dialog = e.control;
        var isSave = dialog.returnValue;
        //console.log("isSave : ", isSave);
        if (isSave) {
            doDtlList(); // 재조회
        }        
    }, initValue);
    
//    util.openMainMenu(app, "app/couns/constt/chttmng/inqSpclaDetail", "특별관리 대상자 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            if (pcEmb.hasAppMethod("setDtlData")) {
//                pcEmb.callAppMethod("setDtlData", "chatt",data);
//            }
//        })
//    });              
}

/*
 * "위기관리등록" 버튼(grp11Btn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp11BtnClick(e){
    var grp11Btn = e.control;
    var initValue={
        bbscttNo        : util.DataSet.getValue(app, "dsBoardList", 0, "CHRO_NO")           // 게시글 고유번호 -> 채팅방번호 셋팅 
        , bbscttCd      : "24"                                                              // 게시글유형구분코드
        , clienaId      : util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID")         // 내담자Id
        , clienaNm      : util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_NM_ENCPT")   // 내담자명
        , chttTypeSeCd  : util.DataSet.getValue(app, "dsBoardList", 0, "CHTT_TYPE_SE_CD")   // 채팅유형구분
    };
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvDetail", "연계 상담 보기", 940, 760, function(e){
        doDtlList(); // 재조회
    }, initValue);
    
}

/*
 * "사례선정" 버튼(btnSupv)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSupvClick(e){
    var btnSupv = e.control;
    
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
// 특별관리대상, 위기관리 및 슈퍼비전 함수 End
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
    
    var vcSttsLclasCombo = app.lookup("cmbProbmSttsLclas");
    var vaNewSelt = vcSttsLclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsLclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD", psState);
}

function cmbProbmSttsMlsfcSelectionChange(psState) {
    
    var vcSttsMlsfcCombo = app.lookup("cmbProbmSttsMlsfc");
    var vaNewSelt = vcSttsMlsfcCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsMlsfcCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD", psState);
}

function cmbProbmSttsSclasSelectionChange(psState) {
    
    var vcSttsSclasCombo = app.lookup("cmbProbmSttsSclas");
    var vaNewSelt = vcSttsSclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsSclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD", psState);
}

function cmbProbmCasLclasSelectionChange(psState) {
    
    var vcCasLclasCombo = app.lookup("cmbProbmCasLclas");
    var vaNewSelt = vcCasLclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcCasLclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_CAS_LCLAS_SE_CD", psState);
}

function cmbProbmCasSclasSelectionChange(psState) {
    
    var vcCasSclasCombo = app.lookup("cmbProbmCasSclas");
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
    var vcCmbProbmLv2 = app.lookup("cmbProbmSttsMlsfc");
    var vcCmbProbmLv3 = app.lookup("cmbProbmSttsSclas");
    var vcCmbProbmLv4 = app.lookup("cmbProbmCasLclas");
    var vcCmbProbmLv5 = app.lookup("cmbProbmCasSclas");
    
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
                    util.Control.setEnable(app, false, "cmbProbmSttsMlsfc");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmbProbmSttsSclas");
                    break;
                case 2:
                    util.Control.setEnable(app, false, "cmbProbmCasLclas");
                    
                    break;
                case 3:
                    util.Control.setEnable(app, false, "cmbProbmCasSclas");
                    break;
            }
        } else {
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, true, "cmbProbmSttsMlsfc");
                    break;
                case 1:
                    util.Control.setEnable(app, true, "cmbProbmSttsSclas");
                    break;
                case 2:
                    util.Control.setEnable(app, true, "cmbProbmCasLclas");
                    break;
                case 3:
                    util.Control.setEnable(app, true, "cmbProbmCasSclas");
                    break;
            }
        }
    });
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
    
    var checkedList = rdb1.value;
    var linkInstIpb = app.lookup("ipbLinkPrcsCn");
    
    console.log(checkedList);
    
    /*
    if (checkedList != null && checkedList != "") {
        
        if (checkedList.match("02")) {
            
            linkInstIpb.enabled = true;
            
        } else {
            
            linkInstIpb.value = null;
            linkInstIpb.enabled = false;
            
        }
        
    } else {
        
        linkInstIpb.value = "";
        linkInstIpb.enabled = false;
            
    }
    */
    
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
        app.lookup("grpData").redraw();
        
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
        app.lookup("grpData").redraw();
        
    }, voInitValue);
    
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 연계처리내역 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 좌측 하단 Button 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "설문결과" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    var initValue = {
        BBSCTT_ESNTAL_NO: util.DataMap.getValue(app, "dmDtlParam", "CHRO_NO"),
        BBSCTT_TYPE_SE_CD: "24",
    }
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/counsScD2511", "설문결과" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    }, initValue);
    
    // openSulmunPopup();
}

/**
 * 설문결과 팝업 호출
 */
function openSulmunPopup(){
    var initValue = util.DataMap.getValue(app, "dmDtlParam", "CHRO_NO");
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbscttPopup", "설문결과" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
            
        }
    }, initValue);   
}

/*
 * "메일발송" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송" , 1050, 820, function(/*cpr.events.CUIEvent*/ e){
        
    });  
}

/*
 * "문자발송" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    });  
}

/*
 * "CYS-NET 연계" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    openlink(); 
}

function openlink(){    
    var detailUrl     = "app/itgcm/linkmng/outsd/linkTrprRqst";
    var detailTitle   = "연계대상자의뢰등록";
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE",
                    "param" : "01",
                    "linkBbscttEsntalNo" : util.DataSet.getValue(app, "dsBoardList", 0, "CHRO_NO"),
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE",
                "param" : "01",
                "linkBbscttEsntalNo" : util.DataSet.getValue(app, "dsBoardList", 0, "CHRO_NO"),
            });
        }
    });
}

/*
 * "슈퍼바이져 긴급개입" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    var btn11 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    /*
     * validation Check
     * 1. 내담자 성별 - AYE100 ok
     * 2. 문제상태
     */
    
    var dsBoardList = app.lookup("dsBoardList");
    
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
    
    var cmbProbmSttsLclas = app.lookup("cmbProbmSttsLclas");    // 문제상태대분류
    var cmbProbmSttsMlsfc = app.lookup("cmbProbmSttsMlsfc");    // 문제상태중분류
    var cmbProbmSttsSclas = app.lookup("cmbProbmSttsSclas");    // 문제상태소분류
    var cmbProbmCasLclas = app.lookup("cmbProbmCasLclas");      // 문제원인대분류
    var cmbProbmCasSclas = app.lookup("cmbProbmCasSclas");      // 문제원인소분류
    
    console.log("cmbProbmSttsLclas.enabled ::: " + cmbProbmSttsLclas.enabled);
    console.log("cmbProbmSttsMlsfc.enabled ::: " + cmbProbmSttsMlsfc.enabled);
    console.log("cmbProbmSttsSclas.enabled ::: " + cmbProbmSttsSclas.enabled);
    console.log("cmbProbmCasLclas.enabled ::: " + cmbProbmCasLclas.enabled);
    console.log("cmbProbmCasSclas.enabled ::: " + cmbProbmCasSclas.enabled);
    
    if (userGroupAuthrt == 340) {
        if (!util.validate(app, "rdbSxdc")) return false;
        if (cmbProbmSttsLclas.enabled) {
            if (!util.validate(app, "cmbProbmSttsLclas")) return false;
        }
        if (cmbProbmSttsMlsfc.enabled) {
            if (!util.validate(app, "cmbProbmSttsMlsfc")) return false;
        }
        if (cmbProbmSttsSclas.enabled) {
            if (!util.validate(app, "cmbProbmSttsSclas")) return false;
        }
        if (cmbProbmCasLclas.enabled) {
            if (!util.validate(app, "cmbProbmCasLclas")) return false;
        }
        if (cmbProbmCasSclas.enabled) {
            if (!util.validate(app, "cmbProbmCasSclas")) return false;
        }
    }
    
    console.log("게시글(원글) 변경사항 Check ::: " + dsBoardList.isModified());
    
    if (dsBoardList.isModified()) {
        util.Msg.confirm(app, "CRM-M001", null, function() {
            util.Submit.send(app, "subDtlSave", function(pbSuccess) {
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
function onBtnReviseClick(e){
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

    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];                       // session 그룹권한구분코드
    var logId = util.Auth.getUserInfo(app, "USER_ID");                      // session ID
    var cnsltntId = app.lookup("dsBoardList").getValue(0, "CNSLTNT_ID");    // 원글 - 상담자 ID
    
    // 삭제 권한 ▷ 관리자(그룹권한구분코드 340 이외의 전부 해당)이거나 채팅 상담자인 경우
    //if(userGroupAuthrt != "340" || cnsltntId == logId) {
    if(userGroupAuthrt != "340") { // 담당자는 무조건 삭제 못함(2023.06.29반부장님 요청)
        util.Msg.confirm(app, "CRM-M002", null, function() {
            
            // 채팅이력(AYB200) 데이터 삭제
            util.DataSet.deleteRow(app, "dsBoardList", 0);
            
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
function onBtnListClick(e){
    var btnList = e.control;
    
    // 목록창 전환    
    selectMdiListItem();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}
// ------------------------------------------------------------------------------------------------------------------------------------
// CRUD Button 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------