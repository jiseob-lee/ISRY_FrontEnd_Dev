/************************************************
 * @파일명 : reqstdMng.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 9. 13. 오후 5:46:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting] 영역
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Object Setting] 대상자용 - 대상자 등록 팝업(trprInqInsertPop.js) 참조함.
//================================================================================= 
var vsSysMenuNo = ""; // 시스템메뉴번호
var vsFormat = "";
var vdTodayDate = ""; // 오늘일자
var vsToday = ""; // 오늘일자(YYYYMMDD)
var vsCurrentYear = ""; // 올해연도(YYYY)

var userId = ""; // 사용자ID
var userNm = ""; // 사용자명
var userContacts = ""; // 권한목록
var untTaskwkSeCd = ""; // 단위업무
var untTaskwk = ""; // 단위업무

//var msCrudType     = "READ"; // step에 따른 탭 상태
var vsTrprInfoNo = ""; // 대상자정보번호(TR)
var arrCttpcInfoCotrolId = []; // 연락처정보 입력 컨트롤 ID

// 중복조회
var vsTrprNmCnt = "";
var vsRrnoCnt = "";
var vsTrprTelnoCnt = "";
var vsMblTelnoCnt = "";
var vsEmlAddrCnt = "";
var vsMsngrIdCnt = "";

// 2002-09-01 YOO.CHI.HOON ( 박종선 이사 최종 정리 대상자등록 및 개인식별)
var sTrprNm = ""; // 대상자명
var sRrno = ""; // 주민번호         
var sTrprTelno = ""; // 전화번호         
var sMblTelno = ""; // 휴대전화번호
var sEmlAddr = ""; // 이메일주소  
var sMsngrId = ""; // 메신저아이디  

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo = ""; // 종사자 번호
var instNo = ""; //  기관 번호
var instNm = ""; // 기관명 InstNm[0] : 단위업무명 , InstNm[01] : 소속기관명
var enfsnNo = ""; // 종사자번호

//=================================================================================
// [Object Setting] 신청자용
//================================================================================= 
var paraCn = null; // 메뉴 파라미터
var isSave = false; // 저장여부
var viewType = ""; // 화면 타입

var selectedTabIndex = 0;

var rqstPicYn = "Y"; // 의뢰관리자 여부 기본 값 Y

// 상태 대분류, 소분류
var stateLclas = "";
var stateSclas = "";

// 수정권한요청여부
var mdfcnAuthrtDmndYn = "N";

// 신청내용수정가능여부
var aplyCnMdfcnPsbltyYn = "Y";

// 첨부파일 겟 수
var fileCnt = 0;

// 서류제출구분코드 0:예 / 1:아니오
var papersSbmsnSeCd = "";

var vsAplyRcptSn = ""; // 신청접수일련번호

var aplcntSeCd = ""; // 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99)

var qustnbScoreEvlStts = ""; // 설문지점수 폼 평가 라디오 버튼 표시용

var sPrcsSe = "READ"; //대상자정보사진 READ/WRITE 구분

var isEntscAplyPsbltyYn = false;
//=================================================================================
// [Function] 공통 프로세스 영역
//================================================================================= 

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            //util.Control.redraw(app, "grpSearch");
            
            // 로그인 사용자 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99) 화면 처리 
            aplcntSeCdChkSetVisibleFalse();
            
            // 설문지템플린아이디 공통코드 데이터(설문발송, 재발송, 작성상태, 발송상태 이력) 용
            setQustnbTmptId();
            
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    clearVariable();
    isSave = false;
    
    // 접속 경로
    paraCn = app.getHostAppInstance().getAppProperty("PARA_CN");
    
    // 최초 화면 로드시는 Tab index = 0
    app.lookup("tabContents").setSelectedTabItem(app.lookup("tabContents").getTabItemByID(1));
    selectedTabIndex = app.lookup("tabContents").getSelectedTabItem().itemIndex;
    
    // 화면 구성 타입(등록, 상세, 수정, 삭제)
    viewType = psType;
    
    var voDmAplCntDtl = app.lookup("dmAplCntDtl");
    var voDmSearch = app.lookup("dmSearch");
    // 목록에서 전달받은 데이터
    voDmSearch.clear();
    
    // 신청상세 데이터맵
    voDmAplCntDtl.clear();
    
    // ### 대상자용 ### 초기 셋팅
    trprObjectSetting(poData["RSFR_INST_NO"]);
    
    // 대상자 상세 데이터맵
    app.lookup("dmDetail").clear();
    
    // ### 대상자용 ### 사례대상정보는 이충수매니저님께 질문 필요.
    // 2022-07-05 YOO.CHI.HOON 
    //    app.lookup("dmDetail").setValue("CASE_TRPR_TYPE_SE_CD", "02"); // 사례대상자유형 구분코드 01: 발굴대상자 default. 발굴대상자(01), 기관의뢰대상자(02), 병무청연계대상자(03), 복지부연계대상자(04)
    //    app.lookup("dmDetail").setValue("CASE_TRPR_APLY_YN", "N"); // 사례대상자 신청여부 코드 'Y' : 예 default 셋팅
    //    app.lookup("dmDetail").setValue("CASE_MNG_SE_CD", "01"); // 사례관리구분코드 02 / 사례대상자미신청(01), 사례대상자신청(대기상태)(02), 사례대상자미선정(03), 사례대상자선정(04)
    //    app.lookup("dmDetail").setValue("CASE_TRPR_NOAP_CS_SE_CD", "20"); //사례대상자미신청사유구분코드 - 신청접수진행중(20)
    //    
    //    app.lookup("dmDetail").setValue("RCPT_PIC_NO", enfsnNo); // 담당자번호 session 로그인정보
    //    app.lookup("dmDetail").setValue("RCPT_PIC_NM", userNm); // 담당자명 session 로그인정보 
    //    app.lookup("dmDetail").setValue("RCPT_INST_NO", instNo); // 담당자소속번호 session 로그인정보
    //    app.lookup("dmDetail").setValue("RCPT_INST_NM", instNm[01]); // 담당자소속기관명 session 로그인정보
    
    voDmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwk); // 단위업무구분코드
    voDmSearch.setValue("SYS_DATE", vsToday); // 현재일자
    voDmSearch.setValue("USER_ID", userId); // 사용자아이디
    voDmSearch.setValue("INST_NO", instNo); // 사용자기관번호
    voDmSearch.setValue("ENFSN_NO", enfsnNo); // 사용자종사자번호
    
    voDmSearch.setValue("TRPR_INFO_NO", poData["TRPR_INFO_NO"]); // 대상자정보번호
    voDmSearch.setValue("APLY_RCPT_SN", poData["APLY_RCPT_SN"]); // 신청접수일련번호
    app.lookup("dmParam").setValue("TRPR_INFO_NO", poData["TRPR_INFO_NO"]); // 대상자정보번호(면접심사채점표 점수 구하기위함)
    app.lookup("dmParam").setValue("APLY_RCPT_SN", poData["APLY_RCPT_SN"]); // 신청접수일련번호(면접심사채점표 점수 구하기위함)
    
//    console.log("TRPR_INFO_NO = " + voDmSearch.getValue("TRPR_INFO_NO"));
//    console.log("APLY_RCPT_SN = " + voDmSearch.getValue("APLY_RCPT_SN"));
//    console.log("viewType = " + viewType);
//    console.log("paraCn = " + paraCn);
    
    fn_callCommCd(); // 공통코드 조회
    
    doDtl();
}
exports.setDtlData = setDtlData;

/**
 * 로그인 사용자 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99) 화면 처리 visible false 처리
 */
function aplcntSeCdChkSetVisibleFalse() {
    
    var dsTrprSrvyRcptnMthdSeCd = app.lookup("dsTrprSrvyRcptnMthdSeCd"); // 대상자설문수신방법구분코드
    var dsPrtcrSrvyRcptnMthdSeCd = app.lookup("dsPrtcrSrvyRcptnMthdSeCd"); // 보호자설문수신방법구분코드
    var dsPicSrvyRcptnMthdSeCd = app.lookup("dsPicSrvyRcptnMthdSeCd"); // 담당자설문수신방법구분코드
    
    var row1 = [];
    var row2 = [];
    var row3 = [];
    
    //aplcntSeCd = "01";
    //console.log("## aplcntSeCd = " + aplcntSeCd);
    
    if (aplcntSeCd == "01") {
        // 의로담당자 설문수신방법
        row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        //row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '3'");
        //dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        
        // 대상자 설문수신방법
        row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '1'");
        dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        
        // 보호자 설문수신방법
        row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '1'");
        dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        
    } else if (aplcntSeCd == "02") {
        
        // 의로담당자 설문수신방법
        row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '1'");
        dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        
        // 대상자 설문수신방법
        row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '1'");
        dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        
        // 보호자 설문수신방법
        row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        //row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '3'");
        //dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        
    } else if (aplcntSeCd == "03") {
        
        // 의로담당자 설문수신방법
        row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '1'");
        dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        
        // 대상자 설문수신방법
        row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        //row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '3'");
        //dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        
        // 보호자 설문수신방법
        row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '1'");
        dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        
    } else if (aplcntSeCd == "99") {
        
        // 의로담당자 설문수신방법
        row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        //row1 = dsPicSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '3'");
        //dsPicSrvyRcptnMthdSeCd.deleteRow(row1[0].getIndex());
        
        // 대상자 설문수신방법
        row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        //row2 = dsTrprSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '3'");
        //dsTrprSrvyRcptnMthdSeCd.deleteRow(row2[0].getIndex());
        
        // 보호자 설문수신방법
        row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '2'");
        dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        //row3 = dsPrtcrSrvyRcptnMthdSeCd.findAllRow("CMMNS_CD_VALUE == '3'");
        //dsPrtcrSrvyRcptnMthdSeCd.deleteRow(row3[0].getIndex());
        
    }
    
    util.Control.redraw(app, "grpData");
    
}

/**
 * 로그인 사용자 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99) 화면 처리 visible false 처리
 */
function setQustnbTmptId() {
    
    var dsQustnbKndSeCd = app.lookup("dsQustnbKndSeCd"); // 설문지종류구분코드
    var dsQustnbTmptIdList = app.lookup("dsQustnbTmptIdList"); // 설문지텝플릿아이디
    dsQustnbTmptIdList.clear();
    
    for (var i = 0; i < 3; i++) {
        dsQustnbTmptIdList.addRow();
        dsQustnbTmptIdList.setValue(i, "QUSTNB_TMPT_MNG_NO", dsQustnbKndSeCd.getValue(app.lookup("cmb" + (i + 18)).getSelectedDataSetIndices(), "ADDTNG_MNG_VALUE1"));
    }
//    console.log("설문지종류구분코드 / 설문지텝플릿아이디");
//    console.log(dsQustnbTmptIdList.getValue(0, "QUSTNB_TMPT_MNG_NO"));
    //console.log(dsQustnbTmptIdList.getValue(2, "QUSTNB_TMPT_MNG_NO"));
    //console.log(dsQustnbTmptIdList.getValue(3, "QUSTNB_TMPT_MNG_NO"));
    
}

function grpRcptRqstCoursVisible(){
    
    var vcGrdFomLot = app.lookup("grpRCPT_RQST_COURS_SE_CD").getLayout();
    if("99999999" == util.DataMap.getValue(app, "dmAplCntDtl", "RCPT_RQST_COURS_SE_CD")){
        vcGrdFomLot.setColumnVisible(1, true);
    }else{
        vcGrdFomLot.setColumnVisible(1, false);
    }
}

//=================================================================================
// [Function] 화면구성 프로세스 영역
//================================================================================= 

/**
 * 초기 화면 구성
 */
function initCrud() {
    
    // 초기 화면 구성 객체 false 처리
    commonSetVisibleFalse();
    
    // 신청자 입력폼 ReadOnly true 처리
    setAplCntReadOnly(true);
    
    // 의뢰 담당자 Form 영역 visible true/false 처리
    rqstPicFormAreaReadOnly(rqstPicYn);
    
    if (!ValueUtil.isNull(paraCn))
        util.Control.setVisible(app, true, "btnClose2"); // Btn[목록]
    util.Control.setReadOnly(app, true, ["grp14", "grp17"]); // Form[서류 점검, 심사(면접)]
    util.Control.setEnable(app, true, ["btn4", "btn5", "btn6"]);
    
    if (viewType == "READ") {
        // 상세
        sPrcsSe = "READ";
        qustnbSndngParamInfo();
    } else if (viewType == "UPDATE") {
        // 수정
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]); // CRUD[저장, 취소]
        sPrcsSe = "WRITE";
        if (stateLclas == '01') {
            // 신청단계
            util.Control.setReadOnly(app, false, "grp14"); // Form[서류 점검]
            app.lookup("cmb2").focus();
        } else if (stateLclas == '04') {
            // 접수단계
            util.Control.setReadOnly(app, false, "grp17"); // Form[심사(면접)]
            app.lookup("cmb2").focus();
        }
        
    }
    
    // 신청 단계에 따른 분기처리
    prgrsStatusCrud();
}

/**
 * 진행 상태에 따른 화면 구성
 */
function prgrsStatusCrud() {
    
    // 프리폼 visible 처리
    switch (stateLclas) {
        case "06":
        case "05":
        case "04":
            if (stateSclas != "0403")
                util.Control.setVisible(app, true, "grp17"); // Form[심사(면접)]
        case "01":
            util.Control.setVisible(app, true, "grp14"); // Form[서류 점검]
    }
    
    if (stateLclas == "01") {
        // ### 신청 단계 제출 상태 체크 #####################################################################
        
        if (stateSclas == "0101") {
            // -------------------------- 신청 - 작성중 -----------------------------------------------------
            util.Control.setEnable(app, false, ["btn4", "btn5", "btn6"]);
            
        } else if (stateSclas == "0102") {
            // ----------------------------- 신청 - 제출 -----------------------------------------------------
            if (viewType == "READ")
                util.Control.setVisible(app, true, ["btnRevise"]); // CRUD[수정]
            
            // 신청서 반송 버튼 노출
            util.Control.setVisible(app, true, ["btnAdd4"]); // Btn[신청서 반송]
            
            // 서류제출 확인되면 접수단계버튼 노출
            if (!ValueUtil.isNull(papersSbmsnSeCd) && viewType == "READ")
                util.Control.setVisible(app, true, ["btnAdd5", "btnAdd6"]); // Btn[접수 승인, 접수 미승인]
        } else if (stateSclas == "0103") {
            // -------------------------------- 신청 - 신청취소 -------------------------------------------------
            
        }
        
    } else if (stateLclas == "04") {
        // ### 접수 단계 상태 체크 #####################################################################
        
        if (stateSclas == "0401") {
            // -------------------------------- 접수 - 승인 ------------------------------------------------
            if (viewType == "READ")
                util.Control.setVisible(app, true, ["btnRevise"]); // CRUD[수정]
            util.Control.setVisible(app, true, ["btnAdd13"]); // Btn[심사포기]
            util.Control.setVisible(app, true, ["btn2", "btn9", "btn10", "btn11"]); // Btn[최종 선정, 선정 예비자, 최종 미선정, 결정 보류]
            
        } else if (stateSclas == "0402") {
            // ---------------------------------- 접수 - 미승인 ----------------------------------------------
            
        } else if (stateSclas == "0403") {
            // ------------------------------- 접수 - 반송 -------------------------------------------
            
        }
        
    } else if (stateLclas == "05") {
        // ### 관리자(입소접수) 심사(면접) 단계 상태 체크 #####################################################################
        util.Control.setVisible(app, true, ["btnAdd13"]); // Btn[심사포기]
        util.Control.setVisible(app, true, ["btn2", "btn9", "btn10", "btn11"]); // Btn[최종 선정, 선정 예비자, 최종 미선정, 결정 보류]
        if (stateSclas == "0501") {
            // ------------------------------- 심사(면접) - 심사포기 ----------------------------------------
            util.Control.setVisible(app, false, ["btnAdd13"]); // Btn[심사포기]
            util.Control.setVisible(app, false, ["btn2", "btn9", "btn10", "btn11"]); // Btn[최종 선정, 선정 예비자, 최종 미선정, 결정 보류]
            
        } else if (stateSclas == "0502") {
            // ------------------------------- 심사(면접) - 미선정 ----------------------------------------
            util.Control.setVisible(app, false, ["btn2", "btn9", "btn10", "btn11"]); // Btn[최종 선정, 선정 예비자, 최종 미선정, 결정 보류]
        } else if (stateSclas == "0503") {
            // ------------------------------- 심사(면접) - 심사중 ----------------------------------------
        } else if (stateSclas == "0504") {
            // ------------------------------- 심사(면접) - 선정 ----------------------------------------
        } else if (stateSclas == "0505") {
            // ------------------------------- 심사(면접) - 보류 ----------------------------------------
        }
        
    } else if (stateLclas == "06") {
        // ### 관리자(입소접수) 최종 단계 상태 체크 #####################################################################
        
        if (stateSclas == "0601") {
            // ------------------------------- 최종 - 미선정 ----------------------------------------
            
        } else if (stateSclas == "0602") {
            // ------------------------------- 최종 - 결정 보류 ----------------------------------------
            util.Control.setVisible(app, true, ["btn2", "btn9", "btn10"]);
            
        } else if (stateSclas == "0603") {
            // ------------------------------- 최종 - 선정 예비자 ----------------------------------------
            app.lookup("btn7").visible = true;
            
        } else if (stateSclas == "0604" || stateSclas == "0605") {
            // ------------------------------- 최종 - 선정 OR 최종 - 선정(대체) ----------------------------------------
            app.lookup("btn18").enabled = true;
            
        }
        
    }
    if (stateSclas == "0101") {
        util.Control.setVisible(app, true, ["btn8", "btn12", "btn13"]);
    }else{
         util.Control.setVisible(app, false, ["btn8", "btn12", "btn13"]);
    }
    util.Control.redraw(app, "grpData");
}

/**
 * 초기 화면 구성시 버튼 및 폼영역 visible false 처리
 */
function commonSetVisibleFalse() {
    
    util.Control.setVisible(app, false, ["grp14", "grp17"]); // Form[서류 점검, 심사(면접)]
    util.Control.setVisible(app, false, ["btnAdd4", "btnAdd5", "btnAdd6"]); // Btn[신청서 반송, 접수 승인, 접수 미승인]
    util.Control.setVisible(app, false, ["btnAdd13"]); // Btn[심사포기]
    util.Control.setVisible(app, false, ["btn7", "btn2", "btn9", "btn10", "btn11"]); // Btn[선정(대체), 최종 선정, 선정 예비자, 최종 미선정, 결정 보류]
    util.Control.setVisible(app, false, ["btnSave", "btnRevise", "btnDelete", "btnRestore", "btnClose2", "btnClose"]); // CRUD[저장, 수정, 삭제, 취소, 목록, 닫기]
    
}

/**
 * 의뢰담당자 입력 Form 영역 visible 처리
 */
function rqstPicFormAreaReadOnly() {
    
    // 의뢰담당자여부에 따라 N인 경우 의뢰담당자 입력 폼, 의뢰담당자 데이터셋 컬럼 초기화
    
    if (rqstPicYn == 'Y') {
        app.lookup("grp9").visible = true;
        
    } else {
        app.lookup("grp9").visible = false;
    }
}

/**
 * 신청자 입력폼 / Tab 영역 ReadOnly 처리
 */
function setAplCntReadOnly(boolean) {
    
    util.Control.setReadOnly(app, boolean, "grp2"); // 신청 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grp9"); // 의뢰담당자 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grp5"); // 의뢰담당자 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grpTrprInfo"); // 대상자 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grpPrtcr"); // 보호자 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grpCaseCommnsInfo"); // Tab 영역(폼 영역에 버튼들은 별도 Enable 처리)
    
}

/**
 * 의뢰담당자, 대상자, 보호자 설문수신방법 상태 체크
 */
function validateSrvyRcptnMthd() {
    
    var trprSrvyRcptnMthdSeCd = util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_SRVY_RCPTN_MTHD_SE_CD"); // 대상자
    var trprMblTelNo = util.DataMap.getValue(app, "dmDetail", "MBL_TELNO"); // 대상자
    
    var prtcrSrvyRcptnMthdSeCd = util.DataMap.getValue(app, "dmAplCntDtl", "PRTCR_SRVY_RCPTN_MTHD_SE_CD"); // 보호자
    var prtcrMblTelNo = util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO"); // 보호자
    
    // 대상자
    if (trprSrvyRcptnMthdSeCd == "3") {
        
        if (trprMblTelNo == "" || trprMblTelNo == null) {
            
            util.Msg.alert(app, "대상자 설문수신방법을 문자 발송으로 선택 하셨습니다.\n휴대폰 번호를 입력해주세요.");
            return false;
            
        }
        
    }
    
    // 보호자
    if (prtcrSrvyRcptnMthdSeCd == "3") {
        
        if (prtcrMblTelNo == "" || prtcrMblTelNo == null) {
            
            util.Msg.alert(app, "보호자 설문수신방법을 문자 발송으로 선택 하셨습니다.\n휴대폰 번호를 입력해주세요.");
            return false;
            
        }
        
    }
    
    return true;
    
}

/**
 * 주민번호입력시 유효성 체크 및 입력 후 개인식별일자 필수 입력
 */
function rrnoValidationChk() {
    
    // 2022-07-21 YOO.CHI.HOON
    var vsRrnoVal = app.lookup("mse_RRNO").value;
    var vsRrnoTxt = app.lookup("mse_RRNO").displayText;
    //var vsIndvIdntfcCrtrYmdVal = app.lookup("dti_INDV_IDNTFC_CRTR_YMD").value;
    var vsIndvIdntfcCrtrYmdVal = vsToday; // 본 화면에는 개인 식별 기준일자 없음 > 오늘 날짜로 셋팅
    
    var psMsgId01 = "주민번호 형식에 맞춰 입력 바랍니다";
    var psMsgId02 = "주민번호 등록시 개인식별일자를 필수 입력 바랍니다";
    var psTitle01 = "주민등록번호";
    var psTitle02 = "개인식별일자";
    var psaArgs = null;
    
    // vsRrnoTxt.trim() != "" 공백으로 체크하면 blur 작동시 입력 후 지우면 계속 false return
    if (vsRrnoTxt != null && vsRrnoVal != "" && vsRrnoVal != null) {
        
        //        var boRrno = util.Validator.checkRRNO(vsRrnoVal);
        var boRrno = util.Validator.isSSN(vsRrnoVal);
        
        // 주민번호 유효성 flase 일때
        if (!boRrno) {
            util.Msg.alert(app, psMsgId01, psaArgs, function() {
                
                util.Control.setFocus(app, "mse_RRNO");
                return false;
            }, psTitle01);
        } else {
            
            if (!ValueUtil.isNull(vsIndvIdntfcCrtrYmdVal)) {
                return true;
                
            } else {
                // 오늘날짜로 하드코딩 else 실행될 수 없음.
                util.Msg.alert(app, psMsgId02, psaArgs, function() {
                    //util.Control.setFocus(app, "dti_INDV_IDNTFC_CRTR_YMD");
                    return false;
                }, psTitle02);
            }
        }
        
    } else {
        return true;
    }
}

/**
 * 입교신청 가능 여부체크
 */
function entscAplyPsbltyYnChk() {
    
//    console.log("##### 입교신청 가능 여부체크 = ");
    var rrno;
    
    var chkSrvcExcnBizNo = util.DataMap.getValue(app, "dmAplCntDtl", "SRVC_EXCN_BIZ_NO").toString();
    //        // 입교신청 가능 연령처리
    if (chkSrvcExcnBizNo == "") {
        
        util.Msg.alert(app, "입교신청 가능 여부체크를 위해 \n저장전 주민번호 입력 및 과정을 먼저 선택해주세요.", null, function() {
            util.Control.setFocus(app, "cmb2");
        }, "과정");
        
        return false;
        
    }
    
    rrno = util.DataMap.getValue(app, "dmDetail", "RRNO").toString();
    if (rrno == "") {
        
        util.Msg.alert(app, "입교신청 가능 여부체크를 위해 \n저장전 주민번호 입력 및 과정을 먼저 선택해주세요.", null, function() {
            util.Control.setFocus(app, "mse_RRNO");
        }, "주민등록번호");
        
        return false;
        
    }
    
    //    과정시작일자 Ex) 2022/11/30
    //    과정종료일자 Ex) 2022/12/30
    //    시작기준일자 =  Ex) (2022-9)/11/30 = 2013/11/30
    //    종료기준일자 =  Ex) (2022-19)/12/30 = 2004/12/30
    // (입교일기준 만9세이상, 퇴교일기준 만18세미만)
    
    rrno = util.DataMap.getValue(app, "dmDetail", "RRNO").toString();
    
    var selectedIndex = app.lookup("cmb2").getSelectedIndices()[0] - 1;
//    console.log("과정 콤보 인덱스 === ", selectedIndex);
    //console.log("문자발송 상태 = " + app.lookup("cmb19").value);
    
    var crseStartYear = util.DataSet.getValue(app, "dsRsfrSrvcCrseCmb", selectedIndex, "SRVC_EXCN_BIZ_BGNG_YMD").toString().substring(0, 4);
    var crseEndYear = util.DataSet.getValue(app, "dsRsfrSrvcCrseCmb", selectedIndex, "SRVC_EXCN_BIZ_END_YMD").toString().substring(0, 4);
    
    var crseStartMd = util.DataSet.getValue(app, "dsRsfrSrvcCrseCmb", selectedIndex, "SRVC_EXCN_BIZ_BGNG_YMD").toString().substring(4, 8);
    var crseEndYMd = util.DataSet.getValue(app, "dsRsfrSrvcCrseCmb", selectedIndex, "SRVC_EXCN_BIZ_END_YMD").toString().substring(4, 8);
    
//    console.log("선택과정 시작년도 = " + crseStartYear);
//    console.log("선택과정 종료년도 = " + crseEndYear);
    
//    console.log("선택과정 시작월일 = " + crseStartMd);
//    console.log("선택과정 종료월일 = " + crseEndYMd);
    
    var startCrtrYmd = (Number(crseStartYear) - 9).toString() + crseStartMd; // 시작기준일자
    var endCrtrYmd = (Number(crseEndYear) - 19).toString() + crseEndYMd; // 종료기준일자
    
//    console.log("startCrtrYmd === " + startCrtrYmd);
//    console.log("endCrtrYmd === " + endCrtrYmd);
    
//    console.log("rrno === " + rrno);
    
    var birthYearFront2 = "";
    
    // 주민번호 7번째 자리 
    //var rrnBackNumFirstNum = Number(rrno.charAt(6));
//    console.log("rrno.charAt(6) === " + rrno.charAt(6));
    var birthYearFront2 = (rrno.charAt(6) <= "2") ? "19" : "20";
//    console.log("birthYearFront2 === " + birthYearFront2);
    
    var birthYmd = birthYearFront2 + rrno.substring(0, 6);
//    console.log("birthYmd === " + birthYmd);
    
    //20131205 >= 20180423 && 20180423 > 20031216
    // 시작기준일자 >= 생년월일 and 생년월일 > 종료기준일자
    //    if (startCrtrYmd >= birthYmd && birthYmd > endCrtrYmd) {
    //        // 적격
    //        console.log("적격 === ");
    //        isEntscAplyPsbltyYn = true;
    //    } else {
    //        // 부적격
    //        util.Msg.alert(app, "입교 대상 연령자격조건에 부합되지 않습니다.\n(입교일기준 만9세이상, 퇴교일기준 만18세미만)");
    //        isEntscAplyPsbltyYn = false;
    //        return false;
    //    }
    isEntscAplyPsbltyYn = true; //나이제한 있다면 이것 풀어야함
    
}

/** 주민등록번호 입력한 경우 주민등록번호의 성별과 성별 라디오버튼 동일 확인
    1 : 1900~1999년도 태어남 남자, 내국인
    2 : 1900~1999년도 태어남 여자, 내국인
    3 : 2000년대출생자 남자, 내국인
    4 : 2000년대출생자 여자, 내국인
    5 : 1900~1999년도 태어남 남자, 외국인
    6 : 1900~1999년도 태어남 여자, 외국인
    7 : 2000년대출생자 남자, 외국인
    8 : 2000년대출생자 여자, 외국인
     
    주민번호에서 성별을 확인하여 성별코드 return (공통코드[남자 : M , 여자 : F])
 * @param {String} rrnoVal
 */
function rrnoSxdcChk(rrnoVal) {
    
    // 2022-10-11 YOO.CHI.HOON 단위테스트 결함사항 추가 ( 주민등록번호를 입력한 경우 주민등록번호로 대상자 성별 상이 체크 알림 )
    // 주민등록번호 13자리    
    if (ValueUtil.isNull(rrnoVal)) return false;
    var vcSxdcCd = "";
    
    // 주민번호 7번째 자리 
    var iSxdcNum = Number(rrnoVal.charAt(6));
    switch (iSxdcNum) {
        case 1:
        case 3:
        case 5:
        case 7:
            vcSxdcCd = "M";
            break;
        case 2:
        case 4:
        case 6:
        case 8:
            vcSxdcCd = "F";
            break;
    }
    return vcSxdcCd;
}

/** 주민번호에서 생년월일을 확인하여 생년월일 8자리 return
 * @param {String} rrnoVal
 */
function rrnoBrdtChk(rrnoVal) {
    // 2022-10-11 YOO.CHI.HOON 성별체크하면서 추가 체크확인
    if (ValueUtil.isNull(rrnoVal)) return false;
    var trprBrdt = "";
    var year = 0;
    
    var iRrnoBrdtNum = rrnoVal.substring(0, 6); // 생년월일 6자리
    var iSxdcNum = Number(rrnoVal.charAt(6)); // 성별구분
    
    switch (iSxdcNum) {
        // 1900년 ~ 1999년
        case 1:
        case 2:
        case 5:
        case 6:
            year = 19;
            break;
            // 2000년대    
        case 3:
        case 4:
        case 7:
        case 8:
            year = 20;
            break;
    }
    trprBrdt = year + iRrnoBrdtNum;
    
    return trprBrdt;
}

/**
 * 설문발송, 문자 재발송 데이터
 */
function qustnbSndngParamInfo() {
    
    util.DataMap.setValue(app, "dmSearch", "SXDC_SE_CD", util.DataMap.getValue(app, "dmDetail", "SXDC_SE_CD"));
    
    var dsQustnbSndngList = app.lookup("dsQustnbSndngList");
    dsQustnbSndngList.clear();
    
    for (var i = 0; i < 3; i++) {
        
        if (i == 0) {
            // 청소년 사전 설문지
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", util.DataSet.getValue(app, "dsQustnbTmptIdList", i, "QUSTNB_TMPT_MNG_NO"));
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "MBL_TELNO")); //  test 번호 : 01063458319     
            dsQustnbSndngList.setValue(i, "RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "TRPR_NM"));
            dsQustnbSndngList.setValue(i, "SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_SRVY_RCPTN_MTHD_SE_CD"));
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "11"); // 대상자관계구분코드
        } else if (i == 1) {
            // 보호자 사전 설문지
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", util.DataSet.getValue(app, "dsQustnbTmptIdList", i, "QUSTNB_TMPT_MNG_NO"));
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO")); //  test 번호 : 01063458319    
            dsQustnbSndngList.setValue(i, "RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "PRTCR_NM"));
            dsQustnbSndngList.setValue(i, "SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "PRTCR_SRVY_RCPTN_MTHD_SE_CD"));
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "12"); // 대상자관계구분코드
        } else if (i == 2) {
            // 문장완성검사
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", util.DataSet.getValue(app, "dsQustnbTmptIdList", i, "QUSTNB_TMPT_MNG_NO"));
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "MBL_TELNO")); // util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO") test 번호 : 01063458319 
            dsQustnbSndngList.setValue(i, "RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "TRPR_NM"));
            dsQustnbSndngList.setValue(i, "SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_SRVY_RCPTN_MTHD_SE_CD"));
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "11"); // 대상자관계구분코드
        }
    }
    
}

/**
 * 목록버튼 클릭 시 전역 변수 모두 초기화
 */
function clearVariable() {
    //=================================================================================
    // [Object Setting] 대상자용 - 대상자 등록 팝업(trprInqInsertPop.js) 참조함.
    //================================================================================= 
    var vsSysMenuNo = ""; // 시스템메뉴번호
    var vsFormat = "";
    var vdTodayDate = ""; // 오늘일자
    var vsToday = ""; // 오늘일자(YYYYMMDD)
    var vsCurrentYear = ""; // 올해연도(YYYY)
    
    var userId = ""; // 사용자ID
    var userNm = ""; // 사용자명
    var userContacts = ""; // 권한목록
    var untTaskwkSeCd = ""; // 단위업무
    var untTaskwk = ""; // 단위업무
    
    //var msCrudType     = "READ"; // step에 따른 탭 상태
    var vsTrprInfoNo = ""; // 대상자정보번호(TR)
    var arrCttpcInfoCotrolId = []; // 연락처정보 입력 컨트롤 ID
    
    // 중복조회
    var vsTrprNmCnt = "";
    var vsRrnoCnt = "";
    var vsTrprTelnoCnt = "";
    var vsMblTelnoCnt = "";
    var vsEmlAddrCnt = "";
    var vsMsngrIdCnt = "";
    
    // 2002-09-01 YOO.CHI.HOON ( 박종선 이사 최종 정리 대상자등록 및 개인식별)
    var sTrprNm = ""; // 대상자명
    var sRrno = ""; // 주민번호         
    var sTrprTelno = ""; // 전화번호         
    var sMblTelno = ""; // 휴대전화번호
    var sEmlAddr = ""; // 이메일주소  
    var sMsngrId = ""; // 메신저아이디  
    
    // 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
    var enfsnNo = ""; // 종사자 번호
    var instNo = ""; //  기관 번호
    var instNm = ""; // 기관명 InstNm[0] : 단위업무명 , InstNm[01] : 소속기관명
    var enfsnNo = ""; // 종사자번호
    
    //=================================================================================
    // [Object Setting] 신청자용
    //================================================================================= 
    var paraCn = null; // 메뉴 파라미터
    var isSave = false; // 저장여부
    var viewType = ""; // 화면 타입
    
    var selectedTabIndex = 0;
    
    var rqstPicYn = "Y"; // 의뢰관리자 여부 기본 값 Y
    
    // 상태 대분류, 소분류
    var stateLclas = "";
    var stateSclas = "";
    
    // 수정권한요청여부
    var mdfcnAuthrtDmndYn = "N";
    
    // 신청내용수정가능여부
    var aplyCnMdfcnPsbltyYn = "Y";
    
    // 첨부파일 겟 수
    var fileCnt = 0;
    
    // 서류제출구분코드 0:예 / 1:아니오
    var papersSbmsnSeCd = "";
    
    var vsAplyRcptSn = ""; // 신청접수일련번호
    
    var aplcntSeCd = ""; // 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99)
    
    var qustnbScoreEvlStts = ""; // 설문지점수 폼 평가 라디오 버튼 표시용
    
    var sPrcsSe = "READ"; //대상자정보사진 READ/WRITE 구분
    
    var isEntscAplyPsbltyYn = false;
    
    app.lookup("btn18").enabled = false;
}
//=================================================================================
// [Function] 신청자 데이터 요청, 저장 프로세스 영역 - 입소관리, 입소접수 공통
//================================================================================= 
/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtl(psStatus) {
    
    //상세 조회 서브미션 호출
    util.Submit.send(app, "subDtl", function(pbSuccess) {
        if (pbSuccess) {
            stateLclas = util.DataMap.getValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD"); // 대분류 진행 상태
            stateSclas = util.DataMap.getValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD"); // 소분류 진행 상태
            papersSbmsnSeCd = util.DataMap.getValue(app, "dmAplCntDtl", "PAPERS_SBMSN_SE_CD"); // 서류제출구분코드 
            rqstPicYn = util.DataMap.getValue(app, "dmAplCntDtl", "RQST_PIC_YN"); // 의뢰관리자여부
            
            if(util.DataMap.getValue(app,"dmAplCntDtl", "RCPT_RQST_COURS_SE_CD") == '99999999')
                util.DataMap.setValue(app, "dmAplCntDtl", "RCPT_RQST_COURS_SE_NM", '기타')
            grpRcptRqstCoursVisible();
            
            // ### 대상자용 ###
            
            // 신청자, 대상자 공용으로 insert, update 구분 사용
            app.lookup("dmDetail").setValue("TYPE", "u");
            
            // 가족정보
            util.Submit.send(app, "subFamInfo", function(pbSuccess) {});
            // 학력상태
            util.Submit.send(app, "subAcbgStts", function(pbSuccess) {});
            // 중단상태
            util.Submit.send(app, "subSchulwDscntc", function(pbSuccess) {});
            // 심사점수
            util.Submit.send(app, "subTest", function(pbSuccess) {
                
                var Qustnb = app.lookup("dsQustnb").getValue(0, "SUMQ");
                var Qustnb2 = app.lookup("dsQustnb2").getValue(0, "SUMQ");
                var Qustnb3 = app.lookup("dsQustnb3").getValue(0, "SUMQ");
                
//                console.log("fewfwfqqwer : " + Qustnb + " +++ and +++ " + Qustnb2 + "--- and --- " + Qustnb3);
                
                // 임시(사전설문지 자가진단 결과가 없을경우 0점)처리
                if (ValueUtil.isNull(Qustnb))
                    Qustnb = '0';
                if (ValueUtil.isNull(Qustnb2))
                    Qustnb2 = '0';
                if (ValueUtil.isNull(Qustnb3))
                    Qustnb3 = '0';
                
                app.lookup("opt55").text = "청소년 인터넷 과의존 자가진단 척도(K척도) " + Qustnb + "점 \n" +
                    "청소년 스마트폰 과의존 자가진단 척도(S-척도) " + Qustnb2 + "점 \n" +
                    "청소년 인터넷 과의존 관찰자 척도(K-척도) " + Qustnb3 + "점"
                
            });
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            formRowVisible_fn("grp_TRPR_REL_SE_CD", "cmb_TRPR_REL_SE_CD", "ipb_TRPR_REL_SE_CD");
            formRowVisible_fn("grp_RESIDE_SHAPE_SE_CD", "cmb_RESIDE_SHAPE_SE_CD", "ipb_RESIDE_SHAPE_SE_CD");
            formRowVisible_fn("grp_FAM_SHAPE_SE_CD", "cmb_FAM_SHAPE_SE_CD", "ipb_FAM_SHAPE_SE_CD");
            
            // 사례이력있을시 경고문구 노출
            if(app.lookup("dmAplCntDtl").getValue("CASE_HSTR_CNT") > 0)
                util.Control.setVisible(app, true, "cominfomsg1");
            else
                util.Control.setVisible(app, false, "cominfomsg1");
            
            // 신청자 초기 화면 구성
            initCrud();
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            
            util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
            
            // ### 대상자용 ###
            // 저장 후 재조회를 위한 신청접수일렬번호, 대상자정보번호(TR)를 반환받는다.
            //            vsTrprInfoNo = app.lookup("subSave").getMetadata("TRPR_INFO_NO");
            //            vsAplyRcptSn = app.lookup("subSave").getMetadata("APLY_RCPT_SN");
            // 재조회용 dmDtlParam에 정보 저장
            //util.DataMap.setValue(app, "dmSeqrch", "TRPR_INFO_NO", vsTrprInfoNo);
            //            app.lookup("dmSearch").setValue("TRPR_INFO_NO", vsTrprInfoNo);
            //            app.lookup("dmSearch").setValue("APLY_RCPT_SN", vsAplyRcptSn);
            
            // 저장 후 화면 재조회 및 READ 상태로 전환
            viewType = "READ";
            doDtl("save");
            
        } else {
            util.Msg.alert(app, "INF-M000", "저장 실패!", null, "미선택");
        }
    });
    
}

/**
 * 단계별 상태 업데이트
 */
function doPrgrsSttsStageUpdate(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subPrgrsSttsStageUpdate", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            doDtl("save");
        }
    });
}

/**
 * 설문발송, 문자 재발송 데이터
 */
function doReSndngQustnb(psStatus, index) {
    
    var voDmSearch = app.lookup("dmSearch");
    voDmSearch.setValue("SXDC_SE_CD", util.DataMap.getValue(app, "dmDetail", "SXDC_SE_CD"));
    var dsQustnbSndngList = app.lookup("dsQustnbSndngList");
    var dsQustnbMngNoList = app.lookup("dsQustnbMngNoList");
    var dmDetail = app.lookup("dmDetail");
    var dmAplCntDtl = app.lookup("dmAplCntDtl");
    
//    for (var i = 0; i < dsQustnbSndngList.getRowCount(); i++) {
//        if (i == index) {
//            voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbMngNoList.getValue(i, "QUSTNB_TMPT_MNG_NO"));
//            voDmSearch.setValue("QUSTNB_MNG_NO", dsQustnbMngNoList.getValue(i, "QUSTNB_MNG_NO"));
//            voDmSearch.setValue("RCPTN_TRPR", dsQustnbSndngList.getValue(i, "RCPTN_TRPR"));
//            voDmSearch.setValue("RCPTN_MBL_TELNO", dsQustnbSndngList.getValue(i, "RCPTN_MBL_TELNO"));
//            voDmSearch.setValue("TRPR_REL_SE_CD", dsQustnbSndngList.getValue(i, "TRPR_REL_SE_CD"));
//            voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", dsQustnbSndngList.getValue(i, "SRVY_RCPTN_MTHD_SE_CD"));
//        }
//    }
    
    var qustnbTmptMngNo = app.lookup("dsQustnbTmptIdList").getValue(index, "QUSTNB_TMPT_MNG_NO");
    
    if (index == 0) {
        // 청소년 사전 설문지
        voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo);
        voDmSearch.setValue("RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "MBL_TELNO")); //  test 번호 : 01063458319     
        voDmSearch.setValue("RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "TRPR_NM"));
        voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_SRVY_RCPTN_MTHD_SE_CD"));
        voDmSearch.setValue("TRPR_REL_SE_CD", "11"); // 대상자관계구분코드
        voDmSearch.setValue("REUS_YN", "N"); // 설문지관리번호 재사용 여부
    } else if (index == 1) {
        // 보호자 사전 설문지
        voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo);
        voDmSearch.setValue("RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO")); //  test 번호 : 01063458319    
        voDmSearch.setValue("RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "PRTCR_NM"));
        voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "PRTCR_SRVY_RCPTN_MTHD_SE_CD"));
        voDmSearch.setValue("TRPR_REL_SE_CD", "12"); // 대상자관계구분코드
        voDmSearch.setValue("REUS_YN", "N"); // 설문지관리번호 재사용 여부
    } else if (index == 2) {
        // 문장완성검사
        voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo);
        voDmSearch.setValue("RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "MBL_TELNO")); // util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO") test 번호 : 01063458319 
        voDmSearch.setValue("RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "TRPR_NM"));
        voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_SRVY_RCPTN_MTHD_SE_CD"));
        voDmSearch.setValue("TRPR_REL_SE_CD", "11"); // 대상자관계구분코드
        voDmSearch.setValue("REUS_YN", "N"); // 설문지관리번호 재사용 여부
    }
    
    //조회 서브미션 호출
    util.Submit.send(app, "subReSndngQustnb", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            isSave = true;
            doDtl("save");
        }
    });
    
}
/**
 * 설문지미리보기(확인) 팝업
 */
function openSurvshtDtlPopup(index) {
    var dsQustnbMngNoList = app.lookup("dsQustnbMngNoList"); // 설문지관리번호리스트
    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbMngNoList.getValue(index, "QUSTNB_MNG_NO"),
        "QUSTNB_TMPT_MNG_NO": dsQustnbMngNoList.getValue(index, "QUSTNB_TMPT_MNG_NO"),
        "UNT_TASKWK_SE_CD": util.DataMap.getValue(app, "dmDetail", "UNT_TASKWK_SE_CD"),
        "SXDC_SE_CD": util.DataMap.getValue(app, "dmDetail", "SXDC_SE_CD"),
        "USER_ID": userId,
        "MNGR_YN": "Y"
    };
    
    var title = "";
    switch (index) {
        case 0:
            title = "설문지(청소년)"
            break;
        case 1:
            title = "설문지(보호자)"
            break;
        case 2:
            title = "문장완성검사(SCT)"
            break;
    }
    
    util.Dialog.open(app, "app/itgcm/outsdsrvyptcptn/CmmnsSurvshtDtlPopup", title, 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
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
                isSave = true;
//                console.log("설문확인 저장 : returnValue ====== " + returnValue);
                doDtl("save");
            }
            
        }
        
    }, initValue);
}
//=================================================================================
// [Function] 대상자 프로세스 영역
//================================================================================= 
/**
 * 대상자용 오브젝트 셋팅
 */
function trprObjectSetting(pInstNo) {
    vsSysMenuNo = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
    vsFormat = app.getAppProperty("format");
    vdTodayDate = moment().format(vsFormat); // 오늘일자
    vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
    vsCurrentYear = moment().subtract(0, "months").format("YYYY"); // 올해연도(YYYY)
    
    userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
    userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
    userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
    untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무
    untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
    enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 사용자종사자번호
    
    //msCrudType     = "READ"; // step에 따른 탭 상태
    vsTrprInfoNo = ""; // 대상자정보번호(TR)
    arrCttpcInfoCotrolId = ["cmn_TRPR_TELNO", "cmn_MBL_TELNO", "ipb_EML_ADDR", "cmb_SNS_SE_CD", "ipb_MSNGR_ID"]; // 연락처정보 입력 컨트롤 ID
    
    // 중복조회
    vsTrprNmCnt = "";
    vsRrnoCnt = "";
    vsTrprTelnoCnt = "";
    vsMblTelnoCnt = "";
    vsEmlAddrCnt = "";
    vsMsngrIdCnt = "";
    
    // 2002-09-01 YOO.CHI.HOON ( 박종선 이사 최종 정리 대상자등록 및 개인식별)
    sTrprNm = ""; // 대상자명
    sRrno = ""; // 주민번호         
    sTrprTelno = ""; // 전화번호         
    sMblTelno = ""; // 휴대전화번호
    sEmlAddr = ""; // 이메일주소  
    sMsngrId = ""; // 메신저아이디  
    
    // 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
    enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자 번호
    if (pInstNo){
        instNo = pInstNo;
    }else{
        instNo = util.Auth.getUserInfo(app, "INST_NO"); //  기관 번호
    }
    instNm = userContacts.split("/"); // 기관명 InstNm[0] : 단위업무명 , InstNm[01] : 소속기관명
}

//=================================================================================
// [Control Event Function] 저장, 수정, 상세 요청 button 처리 프로세스 영역
//=================================================================================

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    var btnRevise = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    viewType = "UPDATE";
    sPrcsSe = ""
    // 신청 접속
    initCrud();
    setAplCntReadOnly(false);
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    viewType = "READ";
    
    doDtl();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    
    /*##############유효성검사(신청정보)##############*/
    if (!util.validate(app, "grp3")) return false;
    
    /*##############유효성검사(의뢰담당자 여부 내 프리폼)#################*/
    if (rqstPicYn == "Y") {
        // 프리폼 내 컬럼 유효성 체크
        if (!util.validate(app, "grp10")) return false;
    }
    
    // 의뢰담당자, 대상자, 보호자 설문 수신 방법 체크
    if (!validateSrvyRcptnMthd()) return;
    
    /*##############유효성검사(생년월일 현재일 이후 입력 여부)###############*/
    var sTrprBrthYmd = app.lookup("dmDetail").getValue("TRPR_BRTH_YMD");
    if (sTrprBrthYmd > vsToday) {
        util.Msg.alert(app, "생년월일이 현재일 이후로 입력되었습니다.\n생년월일을 확인/수정 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmn_TRPR_BRTH_YMD");
        }, "생년월일");
    }
    if (!util.validate(app, "cmn_TRPR_BRTH_YMD")) return false; // 생년월일
    
    // ### 대상자, 보호자 유효성 체크 ###############################################################
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpPrvcSub")) return false;
    
    // 2022-07-21 YOO.CHI.HOON
    // ###################주민번호 및 개인식별번호 다시한번 체크############################
    if (!rrnoValidationChk()) return false;
    
    // ###################입교신청 가능 여부체크 ############################
    entscAplyPsbltyYnChk();
    
    if (isEntscAplyPsbltyYn == false) {
        return false;
    }
    
    if (!util.validate(app, "grpPrtcrSub")) return false;
    
    //######################## 가족정보탭 유효성 체크######################
    if (!util.validate(app, "grdFamInfo", "필수체크")) return false; // 사례대상자가족
    
    //########################학력상태탭 유효성 체크#######################    
    if (!util.validate(app, "grdAcbgStts", "필수체크")) return false; // 학력상태
    
    var grdAcbgSttsRowIndex = util.Grid.getIndex(app, "grdAcbgStts");
    var sMtcltnYmd = util.Grid.getCellValue(app, "grdAcbgStts", "MTCLTN_YMD", grdAcbgSttsRowIndex); /* 입학일자*/
    var sGrdtnYmd = util.Grid.getCellValue(app, "grdAcbgStts", "GRDTN_YMD", grdAcbgSttsRowIndex); /* 졸업일자*/
    
    var isMtcltnYmd = Number(sMtcltnYmd);
    var isGrdtnYmd = Number(sGrdtnYmd);
    
    if (isMtcltnYmd != 0 && isGrdtnYmd > 0) {
        if (isMtcltnYmd >= isGrdtnYmd) {
            var psTitle = "졸업일자";
            var psMsgId = "졸업일자가 입학일자 이전으로 입력되었습니다.\n졸업일자를 확인 후 다시 입력 바랍니다.";
            util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
            return false;
        }
    }
    if (isGrdtnYmd != 0 && isMtcltnYmd > 0) {
        if (isGrdtnYmd <= isMtcltnYmd) {
            var psTitle = "입학일자";
            var psMsgId = "입학일자가 졸업일자 이후로 입력되었습니다.\n졸업일자를 확인 후 다시 입력 바랍니다.";
            util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
            return false;
        }
    }
    
    if (!util.validate(app, "grdSchulwDscntc", "필수체크")) return false; // 중단상태
    
    // 2022-10-11 YOO.CHI.HOON 단위테스트 결함사항으로 인한 추가
    // ##################주민번호와 선택한 성별간 일치, 생일 일치 여부#######################
    var sRrno = app.lookup("dmDetail").getValue("RRNO"); /* 주민등록번호*/
    var sTrprBrthYmd = app.lookup("dmDetail").getValue("TRPR_BRTH_YMD"); /* 대상자생년월일*/
    var sSxdcSeCd = app.lookup("dmDetail").getValue("SXDC_SE_CD"); /* 대상자성별*/
    if (!ValueUtil.isNull(sRrno) || sRrno != "") {
        
        // 성별
        var chkRrnoSxdc = "";
        chkRrnoSxdc = rrnoSxdcChk(sRrno);
        if (sRrno != null) {
            if (sSxdcSeCd != chkRrnoSxdc) {
                var psMsgId = "대상자의 선택한 성별(" + (sSxdcSeCd == "M" ? "남자" : "여자") + ")과 주민등록 번호의 성별(" + (chkRrnoSxdc == "M" ? "남자" : "여자") + ")이 상이합니다. 확인 후 재입력 바랍니다.\n ";
                util.Msg.alert(app, psMsgId, null, function() {
                    util.Control.setFocus(app, "rdb_SXDC_SE_CD");
                }, "주민등록번호 성별");
                return false;
            }
            
            // 생년월일
            var chkRrnoBrthYmd = "";
            chkRrnoBrthYmd = rrnoBrdtChk(sRrno);
            
            if (sTrprBrthYmd != chkRrnoBrthYmd) {
                var psMsgId = "대상자의 입력한 생년월일과(" + (sTrprBrthYmd) + ")과 주민등록 번호의 생년월일이(" + (chkRrnoBrthYmd) + ")이 상이합니다. 확인 후 재입력 바랍니다.";
                util.Msg.alert(app, psMsgId, null, function() {
                    util.Control.setFocus(app, "rdb_SXDC_SE_CD");
                }, "주민등록번호 성별");
                return false;
            }
        }
    }
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpPrtcrSub")) return false;
    
    // ### 서류점검 폼 유효성 체크 ###############################################################
    if (stateSclas == "0102") {
        // 설문지점수 그룹 폼 활성화 여부
        if (ValueUtil.isNull(app.lookup("rdb5").value)) {
            util.Msg.alert(app, "서류점검 폼에 서류제출여부 선택 및 \n보완서류내용을 입력 해주세요.");
            return false;
        } else if (app.lookup("rdb5").value == "0") {
            if (ValueUtil.isNull(app.lookup("ipb18").value)) {
                util.Msg.alert(app, "서류 제출 여부를 아니요로 선택 하셨습니다.  \n보완서류내용을 입력 해주세요.");
                return false;
            }
        }
    }
    
    var psMsgId = "저장하시겠습니까?";
    util.Msg.confirm(app, psMsgId, null, function() {
        doSave(); // 상세저장
    }, function() {
        return false;
    }, "저장확인");
}

/*
 * "목록" 버튼(btnClose2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClose2Click(e) {
    var hostApp = app.getHostAppInstance()
    
    app.getContainer().scrollTo(0, 0);
    if (hostApp.hasAppMethod("selectMdiItem"))
        hostApp.callAppMethod("selectMdiItem", 1, isSave);
    clearVariable();
}

//=================================================================================
// [Control Event Function] 하단 Tab 컨텐츠 button 처리 프로세스 영역
//=================================================================================
/*
 * "청소년 사전 설문지 확인" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    //alert("청소년 사전 설문지");
    openSurvshtDtlPopup(0);
}

/*
 * "보호자 사전 설문지 확인" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) {
    var btn5 = e.control;
    //alert("보호자 사전 설문지");
    
    openSurvshtDtlPopup(1);
}

/*
 * "문장완성검사(SCT) 확인" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    // alert("SCT 검사");
    
    openSurvshtDtlPopup(2);
}

/*
 * "청소년 사전 설문지 재발송" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e) {
    var btn8 = e.control;
    util.Msg.confirm(app, "재발송 하시겠습니까?", null, function(){
        doReSndngQustnb("", 0);
    }, null, "알림", null, true);
}

/*
 * "보호자 사전 설문지 재발송" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e) {
    var btn12 = e.control;
    util.Msg.confirm(app, "재발송 하시겠습니까?", null, function(){
        doReSndngQustnb("", 1);
    }, null, "알림", null, true);
}

/*
 * "문장완성검사(SCT) 재발송" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e) {
    var btn13 = e.control;
    util.Msg.confirm(app, "재발송 하시겠습니까?", null, function(){
        doReSndngQustnb("", 2);
    }, null, "알림", null, true);
}

/*
 * Tab 메뉴 신청서류 > 첨부파일" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e) {
    var btn15 = e.control;
    
    var initValue = {
        "atfino": app.lookup("dmAplCntDtl").getValue("APLY_PAPERS_ATFINO")
    };
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileMultiPopup", "파일 멀티 팝업", 680, 340, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            var returnValue = dialog.returnValue.atfino;
            if (!app.lookup("dmAplCntDtl").getValue("APLY_PAPERS_ATFINO")) {
                app.lookup("dmAplCntDtl").setValue("APLY_PAPERS_ATFINO", returnValue);
                util.Submit.send(app, "subUpdateFile", function(pbSuccess) {});
            }
            util.Submit.send(app, "subAplyPapersCount", function(pbSuccess) {
                if (pbSuccess) {
                    app.lookup("tabContents").redraw();
                }
            });
        }
    }, initValue);
}

/*
 * Tab 메뉴 신청서류 > "참가자동의서작성" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e) {
    var btn19 = e.control;
    var initValue = {
        initValue: app.lookup("dmAplCntDtl").getDatas()
    };
    util.Dialog.open(app, "app/csems/mngrpage/aplcnttrprdtlinfomng/pop/adhrncWrtcnsPop", "참가자 동의서", 1000, 1000, function( /*cpr.events.CUIEvent*/ e) {
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        if (dialog.returnValue) {
            doDtl("save");
        }
    }, initValue);
}

/*
 * Tab 메뉴 신청서류 > "참가신청서작성" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e) {
    var btn16 = e.control;
    
    var initValue = {
        initValue: app.lookup("dmAplCntDtl").getDatas()
    };
    util.Dialog.open(app, "app/csems/mngrpage/aplcnttrprdtlinfomng/pop/ptcptReqstdAplcntPop", "참가신청서", 1000, 1000, function( /*cpr.events.CUIEvent*/ e) {
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        if (dialog.returnValue) {
            doDtl("save");
        }
    }, initValue);
    
}

/** 콤보박스 기타(99) 기타row visible True 
 * @param {String} groupId  // rowVisible 그룹 아이디
 * @param {String} cmbId    // selectionChange 콤보박스 아이디
 * @param {String} ipuId    // 기타입력할 인풋박스 아이디
 */
function formRowVisible_fn(groupId, cmbId, ipuId) {
    
    /* 2022-11-24 YOO.CHI.HOON 대상자등록화면 검토 및 질의 여가부 (추가)*/
    var vcGrdFomLot = app.lookup(groupId).getLayout();
    var vcCmbVal = app.lookup(cmbId).value;
    
    /* 기타99 기타내용 입력*/
    if ("99" == vcCmbVal) {
        vcGrdFomLot.setColumnVisible(1, true);
        util.Control.setFocus(app, ipuId);
        util.Control.setReadOnly(app, false, ipuId);
        
    } else {
        vcGrdFomLot.setColumnVisible(1, false);
        util.Control.reset(app, ipuId);
        util.Control.setReadOnly(app, true, ipuId);
    }
}

//=================================================================================
// [Control Event Function] 접수 버튼 이벤트 프로세스 영역
//================================================================================= 

/*
 * "접수 승인" 버튼(btnAdd5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd5Click(e) {
    var btnAdd5 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    var voDmAplCntDtl = app.lookup("dmAplCntDtl");
    var flag = false;
    var msg = "";
    if (voDmAplCntDtl.getValue("APLY_RCPT_SRNG_PRGRS_STTS_SE_CD") != '0102') {
        flag = true;
        msg = '신청 제출 상태가 아닙니다.';
        util.Msg.alert(app, msg);
        return false;
    }
    
    util.Msg.confirm(app, "접수 승인을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "04");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0401");
        util.DataMap.setValue(app, "dmAplCntDtl", "INTRVW_PTCPTN_SE_CD", "01");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

/*
 * "접수 미승인" 버튼(btnAdd6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd6Click(e) {
    var btnAdd6 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "접수 미승인을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "04");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0402");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "10");
        
        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");
        doPrgrsSttsStageUpdate();
    }, function() {}, "확인");
}

/*
 * "신청서 반송" 버튼(btnAdd4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd4Click(e) {
    var btnAdd4 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "신청서 반송을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "04");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0403");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_CN_MDFCN_PSBLTY_YN", "Y");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

//=================================================================================
// [Control Event Function] 심사(면접) 버튼 이벤트 프로세스 영역
//================================================================================= 

/*
 * "심사포기" 버튼(btnAdd13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd13Click(e) {
    var btnAdd13 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "심사포기를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "05");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0501");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "11");
        
        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

//=================================================================================
// [Control Event Function] 관리자 : 최종 버튼 이벤트 프로세스 영역
//================================================================================= 

/*
 * "최종 미선정" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e) {
    var btn10 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "최종 미선정을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0601");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "14");
        
        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

/*
 * "결정 보류" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e) {
    var btn11 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "결정 보류를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0602");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "15");
        
        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

/*
 * "선정 예비자" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e) {
    var btn9 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "선정 예비자를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0603");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "19");
        
        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

/*
 * "최종 선정" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "최종 선정을 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0604");
        util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "02");
        
        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

/*
 * "선정(대체)" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    var btn7 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    util.Msg.confirm(app, "선정(대체)를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0605");
        util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "02");
        
        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");
        
        doPrgrsSttsStageUpdate();
        
    }, function() {}, "확인");
}

//=================================================================================
// [Control Event Function] 기타 컨트롤 이벤트 프로세스 영역
//================================================================================= 

/*
 * "서류제출 여부" 라디오 버튼(rdb5)에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb5SelectionChange(e) {
    app.lookup("ipb18").clear();
}

/*
 * "서류보기2" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e) {
    var btn14 = e.control;
    var initValue = {
        "TRPR_INFO_NO": util.DataMap.getValue(app, "dmSearch", "TRPR_INFO_NO"),
        "APLY_RCPT_SN": util.DataMap.getValue(app, "dmSearch", "APLY_RCPT_SN"),
    }
    
    util.Dialog.open(app, "app/csems/srnggrdngmng/srnggrdng/intrvwGrdngPop", "면접심사채점표", 1000, 1000, function( /*cpr.events.CUIEvent*/ e) {
        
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
                isSave = true;
                doDtl("save");
            }
            
        }
        
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 addBtn-Click 이벤트 발생 시 호출.
 * 옵션으로 추가한 버튼의 클릭 이벤트
 */
function onComFormTitle3AddBtnClick(e) {
    var voInitValue = {
        ATFINO: app.lookup("dmAplCntDtl").getValue("TRPR_PHOTO_ATFINO"), //파일첨부번호
        PRCS_SE: sPrcsSe //처리구분(READ:사진만 확인가능, WRITE:사진등록 가능)
    };
    
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprPhotoRegPop", "대상자 사진", 260, 295, function(e) {
        var dialog = e.control;
        var returnValue = dialog.returnValue.atfino;
        
        if (returnValue != null) {
            if (!app.lookup("dmAplCntDtl").getValue("TRPR_PHOTO_ATFINO")) {
                app.lookup("dmAplCntDtl").setValue("TRPR_PHOTO_ATFINO", returnValue);
                util.Submit.send(app, "subUpdateTrprPhoto", function(pbSuccess) {});
            }
        }
    }, voInitValue);
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb3SelectionChange(e) {
    var rdb3 = e.control;
    // 의뢰담당자 여부 라디오 버튼 선택
    if (e.newSelection.value == 'Y') {
        rqstPicYn = "Y";
    } else {
        rqstPicYn = "N";
    }
    
    util.DataMap.setValue(app, "dmAplCntDtl", "RQST_PIC_YN", rqstPicYn);
    
    rqstPicFormAreaReadOnly();
}

/*
 * "최종 선정 통지문 보기" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e) {
    var btn18 = e.control;
    util.Submit.send(app, "subCrtfIssuMngNo", function(pbSuccess) {
        if (pbSuccess) {
            var voDmRenu = app.lookup("dmRenu");
            voDmRenu.setValue("NM_DECPT", app.lookup("dmDetail").getValue("TRPR_NM"));
            voDmRenu.setValue("CRTF_SE_CD", "06"); // 06 : 입교대상자 선정통지서
            voDmRenu.setValue("INST_NO", instNo);
            voDmRenu.setValue("UNT_TASKWK_SE_CD", untTaskwk);
            voDmRenu.setValue("RRNO_ENCPT", app.lookup("dmDetail").getValue("RRNO"));
            voDmRenu.setValue("APLY_RCPT_SN", app.lookup("dmAplCntDtl").getValue("APLY_RCPT_SN"));
            voDmRenu.setValue("TRPR_INFO_NO", app.lookup("dmAplCntDtl").getValue("TRPR_INFO_NO"));
            voDmRenu.setValue("OFFCS_INST_NO", app.lookup("dmAplCntDtl").getValue("RSFR_INST_NO"));
            
            var initValue = voDmRenu.getDatas();
            
            util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function() {
                
            }, initValue);
            
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_TRPR_REL_SE_CDSelectionChange(e) {
    var cmb_TRPR_REL_SE_CD = e.control;
    formRowVisible_fn("grp_TRPR_REL_SE_CD", "cmb_TRPR_REL_SE_CD", "ipb_TRPR_REL_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_RESIDE_SHAPE_SE_CDSelectionChange(e) {
    var cmb_RESIDE_SHAPE_SE_CD = e.control;
    formRowVisible_fn("grp_RESIDE_SHAPE_SE_CD", "cmb_RESIDE_SHAPE_SE_CD", "ipb_RESIDE_SHAPE_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_FAM_SHAPE_SE_CDSelectionChange(e) {
    var cmb_FAM_SHAPE_SE_CD = e.control;
    formRowVisible_fn("grp_FAM_SHAPE_SE_CD", "cmb_FAM_SHAPE_SE_CD", "ipb_FAM_SHAPE_SE_CD");
}

/*
 * 마스크 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onMse_RRNOBlur(e) {
    var mse_RRNO = e.control;
    
    if (!ValueUtil.isNull(mse_RRNO.value)) {
        if (util.Validator.isSSN(mse_RRNO.value)) {
            
            var brith = rrnoBrdtChk(mse_RRNO.value);
            var sxdc = rrnoSxdcChk(mse_RRNO.value);
            
            app.lookup("cmn_TRPR_BRTH_YMD").birthDate = brith;
            app.lookup("rdb_SXDC_SE_CD").value = sxdc;
            
        } else {
            util.Msg.alert(app, "주민번호 형식이 일치하지 않습니다.", null, function() {}, "대상자 주민번호");
        }
    }
    app.lookup("cmn_TRPR_BRTH_YMD").redraw();
    app.lookup("rdb_SXDC_SE_CD").redraw();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputSearch(e) {
    var comSearchInput = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "의뢰경로구분 조회";
    
    if (viewType != "READ") {
        util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
            
            var dialog = e.control;
            var voReturnVal = dialog.returnValue;
            
            if (!ValueUtil.isNull(voReturnVal)) {
                
                var grpLot = app.lookup("grpRCPT_RQST_COURS_SE_CD").getLayout();
                
                if ("99" == voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]) {
                    app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_CD", '99999999'); // 접수의뢰경로구분코드
                    app.lookup("dmAplCntDtl").setValue("RCPT_RQST_COURS_SE_CD", '99999999'); // 접수의뢰경로구분코드
                    app.lookup("dmAplCntDtl").setValue("RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]); // 접수의뢰경로구분명
                    
                    grpLot.setColumnVisible(1, true);
                    app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").value = null;
                    app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").userAttr('required', "Y");
                    
                } else {
                    app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                    app.lookup("dmAplCntDtl").setValue("RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                    app.lookup("dmAplCntDtl").setValue("RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]); // 접수의뢰경로구분명
                    
                    grpLot.setColumnVisible(1, false);
                    app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").value = null;
                    app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").userAttr('required', "N");
                }
            }
            app.lookup("grpRCPT_RQST_COURS_SE_CD").redraw();
        });
    }
}

/*
 * "원스크린" 버튼(btnOneScreen)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnOneScreenClick(e){
    var btnOneScreen = e.control;
    
    if(viewType != "READ") return;
    
    var sTrprInfoNo = util.DataMap.getValue(app, "dmDetail", "TRPR_INFO_NO");
    if(ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : sTrprInfoNo};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);
}
