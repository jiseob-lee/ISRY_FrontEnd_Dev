/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var userId = ""; // 사용자ID
var instNo = ""; //  기관 번호
var untTaskwkSeCd = ""; // 단위업무
var trprInfoNo = ""; // 대상자정보번호
var trprNm = ""; // 대상자명
var sxdcSeCd = ""; // 대상자성별
var trprNm = ""; // 대상자명 - 암호화해야함.
var trprMlbTelNo = ""; // 대상자휴대전화번호 - 암호화해야함.
var prtcrNm = ""; // 보호자명
var prtcrMlbTelNo = ""; // 보호자휴대전화번호 - 암호화해야함.
var srvyRcptnMthdSeCd = "01"; // 설문수신방법구분코드
var caseMngNo = ""; // 사례관리번호 CASE_MNG_NO
var caseMngOdrno = ""; // 사례관리차수 CASE_MNG_ODRNO

//=================================================================================
// [Function]
//================================================================================= 	

function callList(poData1, poData2) {
    
    console.log("csems_after_form > callList");
    
    var dmSearch = app.lookup("dmSearch");
    
    app.getHostAppInstance().getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if (ctrl.type == "dataset") {
            if (ctrl.id == "dsDetailInfo") {
                console.log("부모");
                console.log(ctrl.getRowDataRanged());
                userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
                instNo = util.Auth.getUserInfo(app, "INST_NO"); //  기관 번호
                untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
                trprInfoNo = ctrl.getValue(0, "TRPR_INFO_NO"); // 대상자정보번호
                trprNm = ctrl.getValue(0, "TRPR_NM_ENCPT"); // 대상자명
                sxdcSeCd = ctrl.getValue(0, "SXDC_SE_CD"); // 대상자성별
                trprMlbTelNo = ctrl.getValue(0, "MBL_TELNO_ENCPT"); // 대상자휴대전화번호
                prtcrNm = ctrl.getValue(0, "PRTCR_NM_ENCPT"); // 보호자명
                prtcrMlbTelNo = ""; // 보호자휴대전화번호 - 암호화해야함. - 넘겨 주는 값이 없음 확인 필요.
                srvyRcptnMthdSeCd = "01"; // 설문수신방법구분코드
                caseMngNo = ctrl.getValue(0, "CASE_MNG_NO"); // 사례관리번호 CASE_MNG_NO
                caseMngOdrno = ctrl.getValue(0, "CASE_MNG_ODRNO"); // 사례관리차수 CASE_MNG_ODRNO
                
                dmSearch.setValue("USER_ID", userId);
                dmSearch.setValue("INST_NO", instNo);
                dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
                dmSearch.setValue("TRPR_INFO_NO", trprInfoNo);
                dmSearch.setValue("TRPR_NM", trprNm);
                dmSearch.setValue("TRPR_MBL_TELNO", trprMlbTelNo);
                dmSearch.setValue("SXDC_SE_CD", sxdcSeCd);
                dmSearch.setValue("PRTCR_NM", prtcrNm);
                dmSearch.setValue("PRTCR_MBL_TELNO", prtcrMlbTelNo);
                dmSearch.setValue("TRPR_REL_SE_CD", srvyRcptnMthdSeCd);
                dmSearch.setValue("CASE_MNG_NO", caseMngNo);
                dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);
                
                console.log("userId = " + userId);
                console.log("instNo = " + instNo);
                console.log("untTaskwkSeCd = " + untTaskwkSeCd);
                console.log("trprInfoNo = " + trprInfoNo);
                console.log("trprNm = " + trprNm);
                console.log("sxdcSeCd = " + sxdcSeCd);
                console.log("prtcrNm = " + prtcrNm);
                console.log("srvyRcptnMthdSeCd = " + srvyRcptnMthdSeCd);
                console.log("caseMngNo = " + caseMngNo);
                console.log("caseMngOdrno = " + caseMngOdrno);
                
                //util.DataMap.setValue(app, "dmSearch", "TRPR_INFO_NO", ctrl.getValue(0, "TRPR_INFO_NO"));
            }
        }
    });
    
    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    
    setDtlStts(msCrudType);
    
    fn_callCommCd();
    
}
exports.callList = callList;

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 설문지템플린아이디 공통코드 데이터(설문발송, 재발송, 작성상태, 발송상태 이력) 용
            setQustnbTmptId();
            
            util.Control.redraw(app, "grpData");
        }
    });
}

// CRUD 상태에따른 버튼 활성화 이벤트
function setDtlStts(msCrudType) {
    
    console.log("사후설문지CRUD", msCrudType);
    
    util.Control.setEnable(app, false, ["btn2", "btn3", "btn4", "btn5", "btn6"]);
    
    if (msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btn2", "btn3", "btn4", "btn5", "btn6"]);
    }
}
exports.setDtlStts = setDtlStts;

/**
 * 로그인 사용자 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99) 화면 처리 visible false 처리
 */
function setQustnbTmptId() {
    
    var dsQustnbKndSeCd = app.lookup("dsQustnbKndSeCd"); // 설문지종류구분코드
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    dsQustnbTmptIdList.clear();
    
    for (var i = 0; i < 2; i++) {
        dsQustnbTmptIdList.addRow();
        dsQustnbTmptIdList.setValue(i, "QUSTNB_TMPT_MNG_NO", dsQustnbKndSeCd.getValue(i, "ADDTNG_MNG_VALUE2"));
    }
    
    console.log("설문지종류구분코드 / 설문지텝플릿아이디");
    console.log(dsQustnbTmptIdList.getValue(0, "QUSTNB_TMPT_MNG_NO"));
    console.log(dsQustnbTmptIdList.getValue(1, "QUSTNB_TMPT_MNG_NO"));
    
    qustnbSndngParamInfo();
    
    app.lookup("cmb0").visible = false;
    app.lookup("btn4").visible = false;
    app.lookup("btn5").visible = false;
    
    app.lookup("cmb1").visible = false;
    app.lookup("btn2").visible = false;
    app.lookup("btn6").visible = false;
    
    chkTrprCreateQustnbMngNoYn();
    
}

/**
 * 청소년 설문지관리번호 생성여부 조회
 */
function chkTrprCreateQustnbMngNoYn() {
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbTmptIdList.getValue(0, "QUSTNB_TMPT_MNG_NO"));
    dmSearch.setValue("TRPR_REL_SE_CD", "11");
    console.log("체크 청소년 설문지 템플릿 아이디 = " + dmSearch.getValue("QUSTNB_TMPT_MNG_NO"));
    
    util.Submit.send(app, "subChkTrprCreateQustnbMngNoYn", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsQustnbMngNoCreateTrprList = app.lookup("dsQustnbMngNoCreateTrprList");
            console.log("청소년 설문지관리번호 리스트 카운트 = " + dsQustnbMngNoCreateTrprList.getRowCount());
            var count = dsQustnbMngNoCreateTrprList.getRowCount();
            
            //count = 1;
            
            if (count == 0) {
                app.lookup("btn5").visible = true;
            } else if (count > 0) {
                app.lookup("cmb0").visible = true;
                app.lookup("btn4").visible = true;
                app.lookup("btn5").visible = false;
                
                chkTrprSrvyWrtStts();
            }
            
            chkTPrtcrCreateQustnbMngNoYn();
            
        }
    });
}

/**
 * 보호자 설문지관리번호 생성여부 조회
 */
function chkTPrtcrCreateQustnbMngNoYn() {
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbTmptIdList.getValue(1, "QUSTNB_TMPT_MNG_NO"));
    dmSearch.setValue("TRPR_REL_SE_CD", "12");
    
    util.Submit.send(app, "subChkPrtcrCreateQustnbMngNoYn", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsQustnbMngNoCreatePrtcrList = app.lookup("dsQustnbMngNoCreatePrtcrList");
            console.log("보호자 설문지관리번호 리스트 카운트 = " + dsQustnbMngNoCreatePrtcrList.getRowCount());
            
            var count = dsQustnbMngNoCreatePrtcrList.getRowCount();
            
            //count = 1;
            
            if (count == 0) {
                app.lookup("btn6").visible = true;
            } else if (count > 0) {
                app.lookup("cmb1").visible = true;
                app.lookup("btn2").visible = true;
                app.lookup("btn6").visible = false;
                
                chkPrtcrSrvyWrtStts();
            }
            
        }
    });
}

/**
 * 설문발송 PARAM
 */
function qustnbSndngParamInfo() {
    
    var dmSearch = app.lookup("dmSearch");
    
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    var dsQustnbSndngList = app.lookup("dsQustnbSndngList");
    dsQustnbSndngList.clear();
    
    for (var i = 0; i < 2; i++) {
        
        if (i == 0) {
            // 청소년 설문지
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", dsQustnbTmptIdList.getValue(i, "QUSTNB_TMPT_MNG_NO"));
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", dmSearch.getValue("TRPR_MBL_TELNO"));
            dsQustnbSndngList.setValue(i, "RCPTN_NM", dmSearch.getValue("TRPR_NM"));
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "11");
        } else if (i == 1) {
            // 보호자 설문지
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", dsQustnbTmptIdList.getValue(i, "QUSTNB_TMPT_MNG_NO"));
            
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", dmSearch.getValue("PRTCR_MBL_TELNO"));
            
            // 보호자 이름이 빈값이면 "보호자" 로 셋팅
            if (dmSearch.getValue("PRTCR_NM").toString() == "" || dmSearch.getValue("PRTCR_NM") == null) {
                dsQustnbSndngList.setValue(i, "RCPTN_NM", "보호자");
            } else {
                dsQustnbSndngList.setValue(i, "RCPTN_NM", dmSearch.getValue("PRTCR_NM"));
            }
            
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "12");
        }
    }
    
    console.log("설문발송 PARAM");
    console.log(dsQustnbSndngList.getRowDataRanged());
    
}

/**
 * 설문생성
 */
function doCreateQustnb() {
    
    util.Submit.send(app, "subCreateQustnb", function(pbSuccess) {
        if (pbSuccess) {
            
            var subCreateQustnb = app.lookup("subCreateQustnb");
            var qustnbTmptUseYn = subCreateQustnb.getMetadata("USE_YN");
            
            console.log("설문지 사용여부 = " + qustnbTmptUseYn);
            
            if(qustnbTmptUseYn == "N"){
                
                util.Msg.alert(app, "해당 설문지가 사용중지 상태 입니다.\n관리자에게 문의해주세요.");
                return false;
            }else{
                console.log("설문지 사용가능");
                // 생성되었습니다.
                // 설문지관리번호 조회
                chkTrprCreateQustnbMngNoYn();
                
                util.Control.redraw(app, "grpData");
            }
            
            
        }
        
        
    });
    
}

/**
 * 청소년 설문지 작성 여부
 */
function chkTrprSrvyWrtStts() {
    
    var dmSearch = app.lookup("dmSearch");
    
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    
    var dsQustnbMngNoCreateTrprList = app.lookup("dsQustnbMngNoCreateTrprList"); // 청소년 설문지관리번호
    
    dmSearch.setValue("QUSTNB_MNG_NO", dsQustnbMngNoCreateTrprList.getValue(0, "QUSTNB_MNG_NO"));
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbTmptIdList.getValue(0, "QUSTNB_TMPT_MNG_NO"));
    
    util.Submit.send(app, "subTrprSrvyWrtStts", function(pbSuccess) {
        if (pbSuccess) {
            
        }
        
        util.Control.redraw(app, "grpData");
    });
    
}

/**
 * 보호자 설문지 작성 여부
 */
function chkPrtcrSrvyWrtStts() {
    
    var dmSearch = app.lookup("dmSearch");
    
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    
    var dsQustnbMngNoCreatePrtcrList = app.lookup("dsQustnbMngNoCreatePrtcrList"); // 보호자 설문지관리번호
    
    dmSearch.setValue("QUSTNB_MNG_NO", dsQustnbMngNoCreatePrtcrList.getValue(0, "QUSTNB_MNG_NO"));
    dmSearch.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbTmptIdList.getValue(1, "QUSTNB_TMPT_MNG_NO"));
    
    util.Submit.send(app, "subPrtcrSrvyWrtStts", function(pbSuccess) {
        if (pbSuccess) {
            
        }
        
        util.Control.redraw(app, "grpData");
    });
    
}

/**
 * 설문지미리보기(확인) 팝업
 */
function openSurvshtDtlPopup(index) {
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    var dsQustnbMngNoCreateTrprList = app.lookup("dsQustnbMngNoCreateTrprList"); // 청소년 설문지관리번호
    var dsQustnbMngNoCreatePrtcrList = app.lookup("dsQustnbMngNoCreatePrtcrList"); // 보호자 설문지관리번호
    
    var qustnbTmptMngNo = "";
    var qustnbMngNo = "";
    
    if (index == 0) {
        // 청소년
        qustnbTmptMngNo = dsQustnbTmptIdList.getValue(0, "QUSTNB_TMPT_MNG_NO");
        qustnbMngNo = dsQustnbMngNoCreateTrprList.getValue(0, "QUSTNB_MNG_NO");
    } else if (index == 1) {
        // 보호자
        qustnbTmptMngNo = dsQustnbTmptIdList.getValue(1, "QUSTNB_TMPT_MNG_NO");
        qustnbMngNo = dsQustnbMngNoCreatePrtcrList.getValue(0, "QUSTNB_MNG_NO");
    }
    
    console.log("qustnbMngNo = " + qustnbMngNo);
    
    var initValue = {
        "QUSTNB_MNG_NO": qustnbMngNo,
        "QUSTNB_TMPT_MNG_NO": qustnbTmptMngNo,
        "UNT_TASKWK_SE_CD": dmSearch.getValue("UNT_TASKWK_SE_CD"),
        "SXDC_SE_CD": dmSearch.getValue("SXDC_SE_CD"),
        "USER_ID": dmSearch.getValue("USER_ID"),
        "MNGR_YN": "Y",
        
    };
    
    util.Dialog.open(app, "app/itgcm/outsdsrvyptcptn/CmmnsSurvshtDtlPopup", "설문지 미리보기", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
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
        if (!ValueUtil.isNull(returnValue)) {
            // 자원분류관리 목록 > 자원분류관리 등록 저장한 경우  > 팝업 닫을시 자원분류관리 select box 재 조회 갱신
            
            if (returnValue == "save") {
                //popUpSaveYn = "Y";
                //getData();
                //isSave = true;
                console.log("설문확인 저장 : returnValue ====== " + returnValue);
                //doDtl("save");
                chkTrprCreateQustnbMngNoYn();
            }
            
        }
        
    }, initValue);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        //        util.Control.redraw(app, paCtlId);
    }
}

/*
 * "청소년 설문지생성" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) {
    var btn5 = e.control;
    console.log("청소년 설문지 발송");
    // SRVY_TYPE
    util.DataMap.setValue(app, "dmSearch", "REUS_YN", "N");     // 설문지관리번호를 이미 채번된번호로 사용할지 신규 채번할지 여부(Y : 신규채번, N:재사용)
    util.DataMap.setValue(app, "dmSearch", "SRVY_TYPE", "0");
    doCreateQustnb();
}

/*
 * "보호자 설문지생성" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    console.log("보호자 설문지 발송");
    util.DataMap.setValue(app, "dmSearch", "REUS_YN", "N");     // 설문지관리번호를 이미 채번된번호로 사용할지 신규 채번할지 여부(Y : 신규채번, N:재사용)
    util.DataMap.setValue(app, "dmSearch", "SRVY_TYPE", "1");
    doCreateQustnb();
    
}

/*
 * "청소년 결과입력" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click2(e) {
    var btn4 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbMngNoCreateTrprList = app.lookup("dsQustnbMngNoCreateTrprList"); // 청소년 설문지관리번호
    
    console.log("청소년 설문지 오픈");
    console.log(dsQustnbMngNoCreateTrprList.getValue(0, "QUSTNB_MNG_NO"));
    console.log(dsQustnbMngNoCreateTrprList.getValue(0, "QUSTNB_TMPT_MNG_NO"));
    
    openSurvshtDtlPopup(0);
}

/*
 * "보호자 결과입력" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e) {
    var btn2 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbMngNoCreatePrtcrList = app.lookup("dsQustnbMngNoCreatePrtcrList"); // 보호자 설문지관리번호
    
    console.log("보호자 설문지 오픈");
    console.log(dsQustnbMngNoCreatePrtcrList.getValue(0, "QUSTNB_MNG_NO"));
    console.log(dsQustnbMngNoCreatePrtcrList.getValue(0, "QUSTNB_TMPT_MNG_NO"));
    
    openSurvshtDtlPopup(1);
}