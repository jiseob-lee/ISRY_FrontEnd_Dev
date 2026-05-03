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

// 서류제출구분코드 0:예 / 1:아니오
var papersSbmsnSeCd = "";

var vsAplyRcptSn = ""; // 신청접수일련번호

var aplcntSeCd = ""; // 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99)

var qustnbScoreEvlStts = ""; // 설문지점수 폼 평가 라디오 버튼 표시용

var sPrcsSe = ""; //대상자정보사진 READ/WRITE 구분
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

            daeguSetting(); // 대구디딤용 세팅
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {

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

    // ### 신청자용 ### 초기 셋팅
    aplcntObjectSetting();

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

//    console.log("TRPR_INFO_NO = " + voDmSearch.getValue("TRPR_INFO_NO"));
//    console.log("APLY_RCPT_SN = " + voDmSearch.getValue("APLY_RCPT_SN"));
//    console.log("viewType = " + viewType);
//    console.log("paraCn = " + paraCn);
//    console.log("instNo = " + instNo);
//    console.log("instNm[01] = " + instNm[01]);
//    console.log("untTaskwk = " + untTaskwk);

    fn_callCommCd(); // 공통코드 조회

    doDtl();

}
exports.setDtlData = setDtlData;

/**
 * 관리자(입교신청, 입교접수) 화면 구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function initCrud() {

    // 초기 화면 구성 객체 false 처리
    commonSetVisibleFalse();
    //app.lookup("cmb1").selectItem(0);
    // 신청자 입력폼 ReadOnly true 처리
    setAplCntReadOnly(true);

    // 의뢰 담당자 Form 영역 visible true/false 처리
    rqstPicFormAreaReadOnly(rqstPicYn);

    // 설문지점수
    setQustnbGrdngScore();

    // 심사(면접) 점수
    setSrngIntrvwForm();

    if (!ValueUtil.isNull(paraCn))
        util.Control.setVisible(app, true, "btnClose2"); // Btn[목록]
    util.Control.setReadOnly(app, false, ["grp12", "grp14", "grp17"]); // Form[설문지 점수, 서류 점검, 심사(면접)]
    util.Control.setEnable(app, true, ["btn4", "btn5", "btn6", "btn7"]); // 설문지 확인버튼

    if (viewType == "READ") {
        // 상세

        util.Control.setReadOnly(app, true, "grpData"); // Tab 영역(면접정보 ReadOnly = true)

        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); // CRUD[저장, 취소]

        qustnbSndngParamInfo();

    } else if (viewType == "UPDATE") {
        // 수정

        util.Control.setReadOnly(app, false, "grpData"); // Tab 영역(면접정보 ReadOnly = false)

        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]); // CRUD[저장, 취소]

    }

    prgrsStatusCrud();
}

/**
 * 관리자(입교신청, 입교접수) 진행 상태 체크 화면 처리
 */
function prgrsStatusCrud() {

    // 프리폼 visible 처리
    switch (stateLclas) {
        case "06":
            util.Control.setReadOnly(app, true, "grp17"); // Form[심사(면접)]
        case "05":
        case "04":
            util.Control.setReadOnly(app, true, "grp14"); // Form[서류 점검]
            if (stateSclas != "0402" && stateSclas != "0403")
                util.Control.setVisible(app, true, "grp17"); // Form[심사(면접)]
        case "03":
            if (stateSclas != "0301" && stateSclas != "0303")
                util.Control.setVisible(app, true, "grp14"); // Form[서류 점검]
        case "02":
            util.Control.setReadOnly(app, true, "grp12"); // Form[설문지 점수]
        case "01":
            if (stateSclas != "0101" && stateSclas != "0103")
                util.Control.setVisible(app, true, "grp12"); // Form[설문지 점수]
    }

    // ### 단계별 상태 체크 처리
    if (stateLclas == "01") {

        // ### 신청 1단계 제출 상태 체크 #####################################################################

        if (stateSclas == "0101") {

            // 신청자 > 신청서 생성 > 작성중 상태
            util.Control.setEnable(app, false, ["btn4", "btn5", "btn6", "btn7"]);

        } else if (stateSclas == "0102") {

            // 신청자가 1단계 신청서 제출한 단계

            // 수정버튼 visible
            if (viewType == "READ")
                util.Control.setVisible(app, true, "btnRevise");

            //수정 권한 요청, 부여, 회수 상태 체크 버튼 노출
            adminMdfcnAuthrtDmndStatusChk();

            // 신청서 반송 버튼 노출
            util.Control.setVisible(app, true, ["btnAdd4"]); // (신청서 반송)

        } else if (stateSclas == "0103") {

        }

    } else if (stateLclas == "02") {

        // ### 신청 검토 단계(반송, 미선정, 선정) 상태 체크 #####################################################################

        if (stateSclas == "0201") {
            // 신청반송

        } else if (stateSclas == "0202") {
            // 설문지 미선정

        } else if (stateSclas == "0203") {
            // 설문지 선정

        }

    } else if (stateLclas == "03") {

        // ### 2단계 신청 단계 상태 체크 #####################################################################

        if (stateSclas == "0301") {

            // 신청자 > 2단계 신청 작성중 단계

            //수정 권한 요청, 부여, 회수 상태 체크
            adminMdfcnAuthrtDmndStatusChk();

        } else if (stateSclas == "0302") {

            // 신청자 > 2단계 신청 제출한 단계

            // 수정버튼 visible
            if (viewType == "READ")
                util.Control.setVisible(app, true, "btnRevise");

            //수정 권한 요청, 부여, 회수 상태 체크
            adminMdfcnAuthrtDmndStatusChk();

            // 서류제출 확인되면 접수단계버튼 노출
            //            if (!ValueUtil.isNull(papersSbmsnSeCd)) {
            util.Control.setVisible(app, true, ["btnAdd5"]); // (접수승인)
            util.Control.setVisible(app, true, ["btnAdd6"]); // (접수미승인)
            //            }

            util.Control.setVisible(app, true, ["btnAdd12"]); // (접수포기)

            // 신청서 반송 버튼 노출
            util.Control.setVisible(app, true, ["btn1"]); // (2단계신청서 반송)

        } else if (stateSclas == "0303") {

            // 관리자(입교신청 > 접수포기 단계

        }

    } else if (stateLclas == "04") {

        // ### 관리자(입교신청) > 접수(승인, 미승인, 접수 포기) 단계 상태 체크 #####################################################################

        //수정 권한 요청, 부여, 회수 상태 체크
        //adminMdfcnAuthrtDmndStatusChk();

        if (stateSclas == "0401") {
            // 접수 승인
            util.Control.setVisible(app, true, ["btn2", "btn9", "btn10", "btn11"]); // (최종선정, 선정예비자, 최종미선정, 결정보류)

            // 수정버튼 visible
            if (viewType == "READ")
                util.Control.setVisible(app, true, "btnRevise");

        } else if (stateSclas == "0402") {
            // 접수 미승인(접수반려)

        } else if (stateSclas == "0403") {
            // 접수 미승인(접수반송)

        }

    } else if (stateLclas == "05") {
//        console.log("stateLclas ====== " + stateLclas);
//        console.log("stateSclas ====== " + stateSclas);
        // ### 관리자(입교접수) 심사(면접) 단계 상태 체크 #####################################################################
        util.Control.setVisible(app, true, ["btn2", "btn9", "btn10", "btn11"]); // (최종선정, 선정예비자, 최종미선정, 결정보류)
        if (stateSclas == "0501") {
            // 심사(면접) > 심사포기
            util.Control.setVisible(app, false, ["btn2", "btn9", "btn10", "btn11"]); // (최종선정, 선정예비자, 최종미선정, 결정보류)

        } else if (stateSclas == "0502") {
            // 심사(면접) > 미선정
            util.Control.setVisible(app, false, ["btn2", "btn9", "btn10", "btn11"]); // (최종선정, 선정예비자, 최종미선정, 결정보류)

        } else if (stateSclas == "0503") {
            // 심사(면접) > 심사중

            // 수정버튼 visible
            if (viewType == "READ")
                util.Control.setVisible(app, true, "btnRevise");

        } else if (stateSclas == "0504") {
            // 심사(면접) > 선정

        } else if (stateSclas == "0505") {
            // 심사(면접) > 보류

            // 수정버튼 visible
            if (viewType == "READ")
                util.Control.setVisible(app, true, "btnRevise");
        }

    } else if (stateLclas == "06") {

        // ### 관리자(입교접수) 최종 단계 상태 체크 #####################################################################

        if (stateSclas == "0601") {
            // 최종 > 미선정

        } else if (stateSclas == "0602") {
            // 최종 > 결정보류
            util.Control.setVisible(app, true, ["btn2", "btn9", "btn10"]); // (최종선정, 선정예비자, 최종미선정)

        } else if (stateSclas == "0603") {
            // 최종 > 선정예비자
            util.Control.setVisible(app, true, ["btnAdd8"]); // (예비자선정)

        } else if (stateSclas == "0604" || stateSclas == "0605") {
            // 최종 > 선정
            app.lookup("btn18").enabled = true;
        }

    }
    if (stateSclas == "0101" || stateSclas == "0201") {
        util.Control.setVisible(app, true, ["btn8", "btn12", "btn13", "btn14"]);
    }else{
         util.Control.setVisible(app, false, ["btn8", "btn12", "btn13", "btn14"]);
    }
    util.Control.redraw(app, "grpData");
}

/**
 * 신청자용 오브젝트 셋팅
 */
function aplcntObjectSetting() {

    isSave = false; // 저장여부

    rqstPicYn = "Y"; // 의뢰관리자 여부 기본 값 Y

    // 상태 대분류, 소분류
    stateLclas = "";
    stateSclas = "";

    // 수정권한요청여부
    mdfcnAuthrtDmndYn = "N";

    // 신청내용수정가능여부
    aplyCnMdfcnPsbltyYn = "Y";

    // 서류제출구분코드 0:예 / 1:아니오
    papersSbmsnSeCd = "";

    vsAplyRcptSn = ""; // 신청접수일련번호

    aplcntSeCd = ""; // 신청자구분코드(기관:01, 보호자:02, 본인(대상자):03, 기타:99)

    qustnbScoreEvlStts = ""; // 설문지점수 폼 평가 라디오 버튼 표시용

    sPrcsSe = ""; //대상자정보사진 READ/WRITE 구분
}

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

    for (var i = 0; i < 4; i++) {
        dsQustnbTmptIdList.addRow();
        dsQustnbTmptIdList.setValue(i, "QUSTNB_TMPT_MNG_NO", dsQustnbKndSeCd.getValue(app.lookup("cmb" + (i + 14)).getSelectedDataSetIndices(), "ADDTNG_MNG_VALUE1"));
    }

//    console.log("설문지종류구분코드 / 설문지텝플릿아이디");
//    console.log(dsQustnbTmptIdList.getValue(0, "QUSTNB_TMPT_MNG_NO"));
//    console.log(dsQustnbTmptIdList.getValue(2, "QUSTNB_TMPT_MNG_NO"));
//    console.log(dsQustnbTmptIdList.getValue(3, "QUSTNB_TMPT_MNG_NO"));

}

/**
 * 초기 화면 구성시 버튼 및 폼영역 visible false 처리
 */
function commonSetVisibleFalse() {

    // 입교신청용
    util.Control.setVisible(app, false, ["grp12", "grp14"]); // 설문지점수 폼, 서류점검 폼
    util.Control.setVisible(app, false, ["btnAdd8", "btnAdd2", "btnAdd3", "btnAdd4", "btnAdd5", "btnAdd6", "btnAdd12"]); // 수정권한 부여, 수정권한 회수, 신청서 반송, 접수 승인, 접수 반려, 접수포기

    // 입교접수용
    util.Control.setVisible(app, false, ["grp17"]); // 심사(면접) 폼
    util.Control.setVisible(app, false, ["btn2", "btn9", "btn10", "btn11", "btnAdd13", "btn1"]); // 최종 선정, 선정 예비자, 최종 미선정, 결정 보류, 심사포기

    util.Control.setVisible(app, false, ["btnSave", "btnRevise", "btnRestore", "btnClose2"]); // (저장, 수정, 삭제, 취소, 목록)

}

/**
 * 의뢰담당자 입력 Form 영역 Visible 처리
 */
function rqstPicFormAreaReadOnly(rqstPicYn) {

    // 의뢰담당자여부에 따라 N인 경우 의뢰담당자 입력 폼, 의뢰담당자관련 설문지 Visible = false

    if (rqstPicYn == "Y") {

        app.lookup("grp9").visible = true;

        var formLayout = new cpr.controls.layouts.FormLayout();
        formLayout.topMargin = "4px";
        formLayout.rightMargin = "4px";
        formLayout.bottomMargin = "4px";
        formLayout.leftMargin = "4px";
        formLayout.horizontalSpacing = "10px";
        formLayout.verticalSpacing = "8px";
        formLayout.horizontalSeparatorWidth = 1;
        formLayout.verticalSeparatorWidth = 1;
        formLayout.setColumns(["50px", "1fr", "1fr", "100px", "1fr", "160px", "1fr", "1fr"]);
        formLayout.setRows(["25px", "25px", "25px", "25px", "25px"]);
        formLayout.setUseRowShade(0, true);
        app.lookup("grp23").setLayout(formLayout);

    } else {
        app.lookup("grp9").visible = false;

        var formLayout = new cpr.controls.layouts.FormLayout();
        formLayout.topMargin = "4px";
        formLayout.rightMargin = "4px";
        formLayout.bottomMargin = "4px";
        formLayout.leftMargin = "4px";
        formLayout.horizontalSpacing = "10px";
        formLayout.verticalSpacing = "8px";
        formLayout.horizontalSeparatorWidth = 1;
        formLayout.verticalSeparatorWidth = 1;
        formLayout.setColumns(["50px", "1fr", "1fr", "100px", "1fr", "160px", "1fr", "1fr"]);
        formLayout.setRows(["25px", "25px", "25px", "25px"]);
        formLayout.setUseRowShade(0, true);
        app.lookup("grp23").setLayout(formLayout);
    }

}

/**
 * 신청자 입력폼 / Tab 영역 ReadOnly 처리
 */
function setAplCntReadOnly(boolean) {

    util.Control.setReadOnly(app, boolean, "grp3"); // 신청 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grp9"); // 의뢰담당자 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grpPrvcSub"); // 대상자 정보 입력 폼
    util.Control.setReadOnly(app, boolean, "grpPrtcrSub"); // 보호자 정보 입력 폼

    //util.Control.setReadOnly(app, boolean, "grpCaseCommnsInfo"); // Tab 영역(폼 영역에 버튼들은 별도 Enable 처리)

    util.Control.setReadOnly(app, boolean, "comBtnGrid9"); // Tab 영역(행추가, 삭제 버튼 ReadOnly = true)
    util.Control.setReadOnly(app, boolean, "grpFamInfo"); // Tab 영역(가족정보 예외 ReadOnly = true)
    util.Control.setReadOnly(app, boolean, "grpAcbgStts"); // Tab 영역(학력상태 예외 ReadOnly = true)
    util.Control.setReadOnly(app, boolean, "grpSchulwDscntc"); // Tab 영역(학업중단 예외 ReadOnly = true)
    util.Control.setReadOnly(app, boolean, "grpQlfcInfo"); // Tab 영역(신청서류 예외 ReadOnly = true)
    util.Control.setReadOnly(app, boolean, "grpEmpymnInfo"); // Tab 영역(설문지 예외 ReadOnly = true)
    util.Control.setReadOnly(app, boolean, "grp13"); // Tab 영역(최종선정 예외 ReadOnly = true)

    util.Control.setReadOnly(app, boolean, "grp21"); // Tab 영역(면접정보 ReadOnly = true)

}

/**
 * 설문지 점수
 */
function setQustnbGrdngScore() {

    var dsQustnbMngNoList = app.lookup("dsQustnbMngNoList");

    var colStrArray = [];

    if (dsQustnbMngNoList.getRowCount() == 0) {
        colStrArray.push(0);
        colStrArray.push(0);
        colStrArray.push(0);
        colStrArray.push(0);
    } else {

        for (var i = 0; i < dsQustnbMngNoList.getRowCount(); i++) {
//            console.log("값 = " + dsQustnbMngNoList.getValue(i, "GRDNG_SCORE"));
            if (dsQustnbMngNoList.getValue(i, "GRDNG_SCORE") == null || dsQustnbMngNoList.getValue(i, "GRDNG_SCORE") == "") {
                colStrArray[i] = 0;
            } else {
                colStrArray[i] = Number(dsQustnbMngNoList.getValue(i, "GRDNG_SCORE").toString());
            }
        }

    }

    // 선발점수(청소년 47%, 보호자 23%, 정성평가 30%
    var calc0 = Math.round(colStrArray[0] * 0.47);
    var calc1 = Math.round(colStrArray[0] * 0.23);
    var calc2 = Math.round(colStrArray[0] * 0.30);
    var calSum = calc0 + calc1 + calc2;

    //    app.lookup("opt119").text = calc0 + " + " + calc1 + " + " + calc2 + " = " + calSum + "점";
    //    app.lookup("opt121").text = colStrArray[0] + " / " + colStrArray[1] + " / " + colStrArray[2] + " / " + colStrArray[3];
    //    app.lookup("opt122").text = colStrArray[0] + colStrArray[1] + colStrArray[2] + "점";
    //    app.lookup("opt120").text = colStrArray[0] + colStrArray[1] + colStrArray[2] + colStrArray[3] + "점";

}

/**
 * 심사(면접) Form 데이터 셋팅
 */
function setSrngIntrvwForm() {
    var dmAplCntDtl = app.lookup("dmAplCntDtl");

    var calc0 = dmAplCntDtl.getValue("YNGBGS_SCORE");
    var calc1 = dmAplCntDtl.getValue("PRTCR_SCORE");
    var calc2 = dmAplCntDtl.getValue("SCORE");
    if (!calc0)
    	calc0 = 0;
    if (!calc1)
        calc1 = 0;
    //    app.lookup("opt114").text = "청소년 점수(만점:" + calc0 + "점) \n" + "보호자 점수(만점:" + calc1 + "점) \n" + "전체 점수(만점:" + calc2 + "점)"
    app.lookup("opt114").text = "청소년 점수(" + calc0 + "점/38점) \n" + "보호자 점수(" + calc1 + "점/32점) \n" + "전체 점수(" + calc2 + "점/70점)"

}

/**
 * 설문발송, 문자 재발송 데이터
 */
function qustnbSndngParamInfo() {

    var dsQustnbSndngList = app.lookup("dsQustnbSndngList");
    dsQustnbSndngList.clear();

    for (var i = 0; i < 4; i++) {

        if (i == 0) {
            // 청소년 설문지
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", util.DataSet.getValue(app, "dsQustnbTmptIdList", i, "QUSTNB_TMPT_MNG_NO"));
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "MBL_TELNO")); //  test 번호 : 01100000000
            dsQustnbSndngList.setValue(i, "RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "TRPR_NM"));
            dsQustnbSndngList.setValue(i, "SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_SRVY_RCPTN_MTHD_SE_CD"));
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "11");
        } else if (i == 1) {
            // 보호자 설문지
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", util.DataSet.getValue(app, "dsQustnbTmptIdList", i, "QUSTNB_TMPT_MNG_NO"));
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO")); //  test 번호 : 01100000000
            dsQustnbSndngList.setValue(i, "RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "PRTCR_NM"));
            dsQustnbSndngList.setValue(i, "SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "PRTCR_SRVY_RCPTN_MTHD_SE_CD"));
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "12");
        } else if (i == 2) {
            // 보호자 정성평가
            dsQustnbSndngList.addRow();
            dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", util.DataSet.getValue(app, "dsQustnbTmptIdList", i, "QUSTNB_TMPT_MNG_NO"));
            dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO")); // util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO") test 번호 : 01100000000
            dsQustnbSndngList.setValue(i, "RCPTN_TRPR", util.DataMap.getValue(app, "dmDetail", "PRTCR_NM"));
            dsQustnbSndngList.setValue(i, "SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "PRTCR_SRVY_RCPTN_MTHD_SE_CD"));
            dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "12");
        } else if (i == 3) {
            // 담당자 설문지

            if (rqstPicYn == "N") {
//                console.log("rqstPicYn N");
            } else if (rqstPicYn == "Y") {
                dsQustnbSndngList.addRow();
                dsQustnbSndngList.setValue(i, "QUSTNB_TMPT_MNG_NO", util.DataSet.getValue(app, "dsQustnbTmptIdList", i, "QUSTNB_TMPT_MNG_NO"));
                dsQustnbSndngList.setValue(i, "RCPTN_MBL_TELNO", util.DataMap.getValue(app, "dmAplCntDtl", "PIC_MBL_TELNO"));
                dsQustnbSndngList.setValue(i, "RCPTN_TRPR", util.DataMap.getValue(app, "dmAplCntDtl", "PIC_NM"));
                dsQustnbSndngList.setValue(i, "SRVY_RCPTN_MTHD_SE_CD", util.DataMap.getValue(app, "dmAplCntDtl", "PIC_SRVY_RCPTN_MTHD_SE_CD"));
                dsQustnbSndngList.setValue(i, "TRPR_REL_SE_CD", "13");
            }

        }
    }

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

    //20230619 이승재 - 재발송 설문 발송여부 관계없이 무조건 설문하나 더 생성해서 발송
//    for (var i = 0; i < dsQustnbSndngList.getRowCount(); i++) {
//        if (i == index) {
//            voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", app.lookup("dsQustnbTmptIdList").getValue(i, "QUSTNB_TMPT_MNG_NO"));
//            voDmSearch.setValue("RCPTN_MBL_TELNO", dsQustnbSndngList.getValue(i, "RCPTN_MBL_TELNO"));
//            voDmSearch.setValue("RCPTN_TRPR", dsQustnbSndngList.getValue(i, "RCPTN_TRPR"));
//            voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", dsQustnbSndngList.getValue(i, "SRVY_RCPTN_MTHD_SE_CD"));
////            voDmSearch.setValue("QUSTNB_MNG_NO", dsQustnbMngNoList.getValue(i, "QUSTNB_MNG_NO"));
//            voDmSearch.setValue("TRPR_REL_SE_CD", dsQustnbSndngList.getValue(i, "TRPR_REL_SE_CD"));
//            voDmSearch.setValue("REUS_YN", "Y"); // 설문지관리번호를 이미 채번된번호로 사용할지 신규 채번할지 여부(Y : 신규채번, N:재사용)
//        }
//    }
    var qustnbTmptMngNo = app.lookup("dsQustnbTmptIdList").getValue(index, "QUSTNB_TMPT_MNG_NO");
    if (index == 0) {
        // 청소년 설문지
        voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo);
        voDmSearch.setValue("RCPTN_MBL_TELNO", dmDetail.getValue("MBL_TELNO")); //  test 번호 : 01063458319
        voDmSearch.setValue("RCPTN_TRPR", dmDetail.getValue("TRPR_NM"));
        voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", dmAplCntDtl.getValue("TRPR_SRVY_RCPTN_MTHD_SE_CD"));
        voDmSearch.setValue("REUS_YN", "N"); // 설문지관리번호 재사용 여부
        voDmSearch.setValue("TRPR_REL_SE_CD", "11"); // 대상자관계구분코드
    } else if (index == 1) {
        // 보호자 설문지
        voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo);
        voDmSearch.setValue("RCPTN_MBL_TELNO", dmDetail.getValue("PRTCR_MBL_TELNO")); //  test 번호 : 01063458319
        voDmSearch.setValue("RCPTN_TRPR", dmDetail.getValue("PRTCR_NM"));
        voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", dmAplCntDtl.getValue("PRTCR_SRVY_RCPTN_MTHD_SE_CD"));
        voDmSearch.setValue("REUS_YN", "N"); // 설문지관리번호 재사용 여부
        voDmSearch.setValue("TRPR_REL_SE_CD", "12"); // 대상자관계구분코드
    } else if (index == 2) {
        // 보호자 정성평가
        voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo);
        voDmSearch.setValue("RCPTN_MBL_TELNO", dmDetail.getValue("PRTCR_MBL_TELNO")); // util.DataMap.getValue(app, "dmDetail", "PRTCR_MBL_TELNO") test 번호 : 01063458319
        voDmSearch.setValue("RCPTN_TRPR", dmDetail.getValue("PRTCR_NM"));
        voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", dmAplCntDtl.getValue("PRTCR_SRVY_RCPTN_MTHD_SE_CD"));
        voDmSearch.setValue("REUS_YN", "N"); // 설문지관리번호 재사용 여부
        voDmSearch.setValue("TRPR_REL_SE_CD", "12"); // 대상자관계구분코드
    } else if (index == 3) {
        // 담당자 설문지

        if (dmAplCntDtl.getValue("RQST_PIC_YN") == "Y") {
            voDmSearch.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo);
            voDmSearch.setValue("RCPTN_MBL_TELNO", dmAplCntDtl.getValue("PIC_MBL_TELNO"));
            voDmSearch.setValue("RCPTN_TRPR", dmAplCntDtl.getValue("PIC_NM"));
            voDmSearch.setValue("SRVY_RCPTN_MTHD_SE_CD", dmAplCntDtl.getValue("PIC_SRVY_RCPTN_MTHD_SE_CD"));
            voDmSearch.setValue("REUS_YN", "N"); // 설문지관리번호 재사용 여부
            voDmSearch.setValue("TRPR_REL_SE_CD", "13"); // 대상자관계구분코드
        }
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
//    console.log(dsQustnbMngNoList.getRowDataRanged());
//    console.log("설문지관리번호 = " + dsQustnbMngNoList.getValue(index, "QUSTNB_MNG_NO"));
//    console.log("단위업무구분코드 = " + util.DataMap.getValue(app, "dmDetail", "UNT_TASKWK_SE_CD"));
//    console.log("성별 = " + util.DataMap.getValue(app, "dmDetail", "SXDC_SE_CD"));

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbMngNoList.getValue(index, "QUSTNB_MNG_NO"),
        "UNT_TASKWK_SE_CD": util.DataMap.getValue(app, "dmDetail", "UNT_TASKWK_SE_CD"),
        "SXDC_SE_CD": util.DataMap.getValue(app, "dmDetail", "SXDC_SE_CD"),
        "USER_ID": userId,
        "MNGR_YN": "Y",
        "QUSTNB_TYPE": index,
    };

    util.Dialog.open(app, "app/itgcm/outsdsrvyptcptn/CmmnsSurvshtDtlPopup", "설문지", 940, 760, function( /*cpr.events.CUIEvent*/ e) {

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

//대구디딤일 경우의 세팅
function daeguSetting() {
    if (app.lookup("dsRsfrSrvcCrseCmb").getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD") == '002') {
        app.lookup("grp22").getLayout().setRowVisible(3, false);
        app.lookup("rdb6").setFilter("value != 01");
    } else {
        app.lookup("grp22").getLayout().setRowVisible(3, true);
        app.lookup("rdb6").clearFilter();
    }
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
// [Function] 관리자 : 입교신청 프로세스 영역
//=================================================================================

/**
 * 관리자(입교신청) > 신청자 수정 권한 부여, 회수 상태 체크
 */
function adminMdfcnAuthrtDmndStatusChk() {

    // 수정권한요청여부 체크
    if (mdfcnAuthrtDmndYn == "Y") {
        util.Control.setVisible(app, false, ["btnAdd3"]); // (수정권한 회수)
        util.Control.setVisible(app, true, ["btnAdd2"]); // (수정권한 부여)

        // 수정권한 부여, 회수 여부 체크
        if (aplyCnMdfcnPsbltyYn == "N") {

            util.Control.setVisible(app, false, ["btnAdd3"]); // (수정권한 회수)
            util.Control.setVisible(app, true, ["btnAdd2"]); // (수정권한 부여)

        }

    } else if (mdfcnAuthrtDmndYn == "N") {
        util.Control.setVisible(app, false, ["btnAdd3"]); // (수정권한 회수)
        util.Control.setVisible(app, false, ["btnAdd2"]); // (수정권한 부여)

        // 수정권한 부여, 회수 여부 체크
        if (aplyCnMdfcnPsbltyYn == "Y") {

            util.Control.setVisible(app, true, ["btnAdd3"]); // (수정권한 회수)
            util.Control.setVisible(app, false, ["btnAdd2"]); // (수정권한 부여)

        }

    }

}

//=================================================================================
// [Function] 관리자 : 입교접수 프로세스 영역
//=================================================================================

//=================================================================================
// [Function] 신청자 데이터 요청, 저장 프로세스 영역 - 입교관리, 입교접수 공통
//=================================================================================
/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtl(psStatus) {

    //상세 조회 서브미션 호출
    util.Submit.send(app, "subDtl", function(pbSuccess) {
        if (pbSuccess) {
            // dataMap 값 체크
            stateLclas = util.DataMap.getValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD"); // 대분류 진행 상태
            stateSclas = util.DataMap.getValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD"); // 소분류 진행 상태
            mdfcnAuthrtDmndYn = util.DataMap.getValue(app, "dmAplCntDtl", "MDFCN_AUTHRT_DMND_YN"); // 수정권한요청여부
            aplyCnMdfcnPsbltyYn = util.DataMap.getValue(app, "dmAplCntDtl", "APLY_CN_MDFCN_PSBLTY_YN"); // 신청내용수정가능여부
            rqstPicYn = util.DataMap.getValue(app, "dmAplCntDtl", "RQST_PIC_YN"); // 의뢰관리자여부
            qustnbScoreEvlStts = util.DataMap.getValue(app, "dmAplCntDtl", "QUSTNB_SCORE_EVL_STTS"); // 설문지점수 폼 평가 라디오 버튼 표시용
//            console.log("qustnbScoreEvlStts = " + qustnbScoreEvlStts);
            papersSbmsnSeCd = util.DataMap.getValue(app, "dmAplCntDtl", "PAPERS_SBMSN_SE_CD"); // 서류제출구분코드

            if(util.DataMap.getValue(app,"dmAplCntDtl", "RCPT_RQST_COURS_SE_CD") == '99999999')
                util.DataMap.setValue(app, "dmAplCntDtl", "RCPT_RQST_COURS_SE_NM", '기타')
            grpRcptRqstCoursVisible();

//            console.log("##### 기관번호 = " + util.DataMap.getValue(app, "dmAplCntDtl", "RSFR_INST_NO"));
//            console.log("##### 심사결과 = " + util.DataMap.getValue(app, "dmAplCntDtl", "SRNG_RESULT"));

            sPrcsSe = "READ";

            // ### 대상자용 ###

            // 신청자, 대상자 공용으로 insert, update 구분 사용
            app.lookup("dmDetail").setValue("TYPE", "u");

            // 가족정보
            util.Submit.send(app, "subFamInfo", function(pbSuccess) {});
            // 학력상태
            util.Submit.send(app, "subAcbgStts", function(pbSuccess) {});
            // 중단상태
            util.Submit.send(app, "subSchulwDscntc", function(pbSuccess) {});

//            console.log("INTRVW_YMD === " + util.DataMap.getValue(app, "dmAplCntDtl", "INTRVW_YMD"));
            if (util.DataMap.getValue(app, "dmAplCntDtl", "INTRVW_YMD") == "" || util.DataMap.getValue(app, "dmAplCntDtl", "INTRVW_YMD") == null) {
//                console.log("예약 정보 조회");
                app.lookup("dmIntrvwInfo").clear();
                // 면접예약일정
                util.Submit.send(app, "subIntrvwInfo", function(pbSuccess) {
                    // 면접정보
                    util.DataMap.setValue(app, "dmAplCntDtl", "INTRVW_YMD", util.DataMap.getValue(app, "dmIntrvwInfo", "INTRVW_YMD"));
                    util.DataMap.setValue(app, "dmAplCntDtl", "INTRVW_HR", util.DataMap.getValue(app, "dmIntrvwInfo", "INTRVW_HR"));
                });
            } else {
//                console.log("신청자정보 면정정보 있으면 예약정보 조회안함");
            }

            util.Control.redraw(app, "grpData");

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

    var voDmAplCntDtl = app.lookup("dmAplCntDtl");
    var voDmDetail = app.lookup("dmDetail");
    var voDsPapersScrennList = app.lookup("dsPapersScrennList");
    var voDsFamInfo = app.lookup("dsFamInfo");

    voDmAplCntDtl.setValue("HELP_DMND_CN", voDsPapersScrennList.getValue(0, "HELP_DMND_CN"));
    voDmAplCntDtl.setValue("DSCSN_EXPRNC_CN", voDsPapersScrennList.getValue(0, "DSCSN_EXPRNC_CN"));
    voDmAplCntDtl.setValue("ENTSC_MTVTN_NCSSTY_CN", voDsPapersScrennList.getValue(0, "ENTSC_MTVTN_NCSSTY_CN"));

    //    // 전화번호 포메팅
    //    if (!ValueUtil.isNull(voDmAplCntDtl.getValue("PIC_TELNO")))
    //        voDmAplCntDtl.setValue("PIC_TELNO", voDmAplCntDtl.getValue("PIC_TELNO").replace(/-/g, ""));
    //    if (!ValueUtil.isNull(voDmAplCntDtl.getValue("PIC_MBL_TELNO")))
    //        voDmAplCntDtl.setValue("PIC_MBL_TELNO", voDmAplCntDtl.getValue("PIC_MBL_TELNO").replace(/-/g, ""));
    //    if (!ValueUtil.isNull(voDmDetail.getValue("MBL_TELNO")))
    //        voDmDetail.setValue("MBL_TELNO", voDmDetail.getValue("MBL_TELNO").replace(/-/g, ""));
    //    if (!ValueUtil.isNull(voDmDetail.getValue("TRPR_TELNO")))
    //        voDmDetail.setValue("TRPR_TELNO", voDmDetail.getValue("TRPR_TELNO").replace(/-/g, ""));
    //    if (!ValueUtil.isNull(voDmDetail.getValue("PRTCR_MBL_TELNO")))
    //        voDmDetail.setValue("PRTCR_MBL_TELNO", voDmDetail.getValue("PRTCR_MBL_TELNO").replace(/-/g, ""));
    //    if (voDsFamInfo.isModified())
    //        for (var idx = 0; idx < voDsFamInfo.getRowCount(); idx++) {
    //            var row = voDsFamInfo.getRow(idx);
    //            if (!ValueUtil.isNull(row.getValue("MBL_TELNO")))
    //                row.setValue("MBL_TELNO", row.getValue("MBL_TELNO").replace(/-/g, ""));
    //        }

    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {

            util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
            isSave = true;

            // ### 대상자용 ###
            // 저장 후 재조회를 위한 신청접수일렬번호, 대상자정보번호(TR)를 반환받는다.
            //vsTrprInfoNo = app.lookup("subSave").getMetadata("TRPR_INFO_NO");
            //vsAplyRcptSn = app.lookup("subSave").getMetadata("APLY_RCPT_SN");
            // 재조회용 dmDtlParam에 정보 저장
            //util.DataMap.setValue(app, "dmSeqrch", "TRPR_INFO_NO", vsTrprInfoNo);
            //app.lookup("dmSearch").setValue("TRPR_INFO_NO", vsTrprInfoNo);
            //app.lookup("dmSearch").setValue("APLY_RCPT_SN", vsAplyRcptSn);

            // 저장 후 화면 재조회 READ 상태로 전환
            viewType = "READ";

            doDtl("save");

        } else {
            util.Msg.alert(app, "INF-M000", "저장 실패!", null, "미선택");
        }
    });

}

/**
 * 단계별 상태 업데이트 - 공통(입교신청, 입교접수)
 */
function doPrgrsSttsStageUpdate(psStatus) {

    //조회 서브미션 호출
    util.Submit.send(app, "subPrgrsSttsStageUpdate", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            isSave = true;
            // 관리자(입교신청) > 심사포기(접수포기) 경우 ? / 미승인 경우 ?

            doDtl("save");
        }
    });
}

//=================================================================================
// [Function] 신청자 데이터 요청, 저장 프로세스 영역 - 입교관리, 입교접수 공통
//=================================================================================
/**
 * 수정권한 부여 / 회수
 */
function doAplyCnMdfcnPsbltyYn(psStatus, aply, mdfcn) {

    util.DataMap.setValue(app, "dmAplCntDtl", "APLY_CN_MDFCN_PSBLTY_YN", aply);
    util.DataMap.setValue(app, "dmAplCntDtl", "MDFCN_AUTHRT_DMND_YN", mdfcn);

    //조회 서브미션 호출
    util.Submit.send(app, "subAplyCnMdfcnPsbltyYn", function(pbSuccess) {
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
    //arrCttpcInfoCotrolId = ["cmn_TRPR_TELNO", "cmn_MBL_TELNO", "ipb_EML_ADDR", "cmb_SNS_SE_CD", "ipb_MSNGR_ID"]; // 연락처정보 입력 컨트롤 ID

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
    if (pInstNo)
        instNo = pInstNo;
    else
        instNo = util.Auth.getUserInfo(app, "INST_NO"); //  기관 번호
    instNm = userContacts.split("/"); // 기관명 InstNm[0] : 단위업무명 , InstNm[01] : 소속기관명
}

//=================================================================================
// [Control Event Function] onBodyLoad 화면 초기 프로세스 영역
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

}

//=================================================================================
// [Control Event Function] 저장, 수정, 상세 요청 button 처리 프로세스 영역
//=================================================================================
/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;

    // 입교 신청

    // ### 설문지점수 폼 유효성 체크 ###############################################################
    if (stateLclas == "01" && stateSclas == "0102") {
        qustnbScoreEvlStts = util.DataMap.getValue(app, "dmAplCntDtl", "QUSTNB_SCORE_EVL_STTS");
        // 설문지점수 그룹 폼 활성화 여부
        if (qustnbScoreEvlStts == null || qustnbScoreEvlStts == "") {
            util.Msg.alert(app, "서류스크리닝 폼에 평가(미선정/선정)를 \n선택해주세요.");
            return false;
        }

        if (qustnbScoreEvlStts == "01") {
            // 미선정
            util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "02");
            util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0202");
        } else if (qustnbScoreEvlStts == "02") {
            // 선정
            util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "02");
            util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0203");
        }

        //doPrgrsSttsStageUpdate();

    }

    // ### 서류점검 폼 유효성 체크 ###############################################################
    if (stateLclas == "03" && stateSclas == "0302") {
        // 설문지점수 그룹 폼 활성화 여부
        if (papersSbmsnSeCd == null || papersSbmsnSeCd == "") {
            util.Msg.alert(app, "서류점검 폼에 서류제출여부 선택 및 \n보완서류내용을 입력 해주세요.");
            return false;
        } else if (papersSbmsnSeCd == "0") {
            if (util.DataMap.getValue(app, "dmAplCntDtl", "SPLMNT_PAPERS_NM").toString() == "") {
                util.Msg.alert(app, "서류 제출 여부를 아니요로 선택 하셨습니다.  \n보완서류내용을 입력 해주세요.");
                return false;
            }
        }

    }

    doSave();

}

//=================================================================================
// [Function] 관리자 : 입교신청, 입교접수 공통 버튼 이벤트 영역
//=================================================================================

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnRevise = e.control;
    viewType = "UPDATE";

    // 신청 접속
    initCrud();

    sPrcsSe = "WRITE";
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    viewType = "READ";

    // 신청 접속
    doDtl();

    sPrcsSe = "READ";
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
}

//=================================================================================
// [Control Event Function] 하단 Tab 설문지, 신청서류 컨텐츠 button 처리 프로세스 영역
//=================================================================================
/*
 * "설문지 확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    //청소년 설문지

    openSurvshtDtlPopup(0);

}

/*
 * "설문지 확인" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    //보호자 설문지

    openSurvshtDtlPopup(1);
}

/*
 * "설문지 확인" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    //보호자 정성평가

    openSurvshtDtlPopup(2);
}

/*
 * "설문지 확인" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    //담당자 설문지

    if (rqstPicYn == "N") {
        util.Msg.alert(app, "설문지 발송시 의뢰담당자가 없는 경우는  \n설문지 관리번호가 발행되지 않아 확인이 불가능 합니다.");
        return false;
    }

    openSurvshtDtlPopup(3);
}

/*
 * "청소년 설문지 재발송" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) {
    var btn5 = e.control;
    util.Msg.confirm(app, "재발송 하시겠습니까?", null, function(){
        doReSndngQustnb("", 0);
    }, null, "알림", null, true);
}

/*
 * "보호자 설문지 재발송" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    util.Msg.confirm(app, "재발송 하시겠습니까?", null, function(){
        doReSndngQustnb("", 1);
    }, null, "알림", null, true);
}

/*
 * "보호자 정성평가 재발송" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    var btn7 = e.control;
    util.Msg.confirm(app, "재발송 하시겠습니까?", null, function(){
        doReSndngQustnb("", 2);
    }, null, "알림", null, true);
}

/*
 * "담당자 설문지 재발송" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e) {
    var btn8 = e.control;
    util.Msg.confirm(app, "재발송 하시겠습니까?", null, function(){
        doReSndngQustnb("", 3);
    }, null, "알림", null, true);
}

//=================================================================================
// [Function] 관리자 : 입교신청 버튼 이벤트 프로세스 영역
//=================================================================================

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb7SelectionChange(e) {
    var rdb7 = e.control;

    // 설문지 점수 > 평가 선정 / 미선정 라디오 버튼
    var selectedRd = e.newSelection.value;

    // 데이터 셋팅
    if (selectedRd == 1) {
        // 미선정
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "02");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0202");
    } else if (selectedRd == 2) {
        //선정
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "02");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0203");
    }

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb5SelectionChange(e) {
    var rdb5 = e.control;

    var selectedRd = e.newSelection.value;

    app.lookup("ipb18").text = "";
    util.DataMap.setValue(app, "dmAplCntDtl", "SPLMNT_PAPERS_NM", "");
    papersSbmsnSeCd = selectedRd;
}

/*
 * "수정권한 부여" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd2 = e.control;

    util.Msg.confirm(app, "수정권한 부여를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        doAplyCnMdfcnPsbltyYn("", "Y", "N");
    }, function() {}, "확인");

}

/*
 * "수정권한 회수" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd3 = e.control;

    util.Msg.confirm(app, "수정권한 회수를 선택하셨습니다.\n처리하시겠습니까?", null, function() {
        doAplyCnMdfcnPsbltyYn("", "N", "Y");
    }, function() {}, "확인");

}

/*
 * "신청서 반송" 버튼(btnAdd4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd4Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd4 = e.control;

    util.Msg.confirm(app, "신청서 반송을 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "02");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0201");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_CN_MDFCN_PSBLTY_YN", "Y");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");

}

/*
 * "접수 승인" 버튼(btnAdd5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd5Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd5 = e.control;

    util.Msg.confirm(app, "접수 승인을 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "04");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0401");
        if (app.lookup("dmAplCntDtl").getValue("PAPERS_SBMSN_SE_CD") == null ||
            app.lookup("dmAplCntDtl").getValue("PAPERS_SBMSN_SE_CD") == '') {
            app.lookup("dmAplCntDtl").setValue("PAPERS_SBMSN_SE_CD", '1');
        }

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");

}

/*
 * "접수 미승인" 버튼(btnAdd6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd6Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd6 = e.control;

    util.Msg.confirm(app, "접수 미승인을 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "04");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0402");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "10");

        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");

        doPrgrsSttsStageUpdate();
    }, function() {}, "확인");

}

/*
 * "접수포기" 버튼(btnAdd12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd12Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd12 = e.control;

    util.Msg.confirm(app, "접수포기를 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "03");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0303");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "09");

        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");

}

//=================================================================================
// [Function] 관리자 : 입교접수 버튼 이벤트 프로세스 영역
//=================================================================================

/*
 * "최종 선정" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btn2 = e.control;

    util.Msg.confirm(app, "최종 선정을 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0604");
        util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "02");

        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");

}

/*
 * "선정 예비자" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btn9 = e.control;

    util.Msg.confirm(app, "선정 예비자를 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0603");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "19");

        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");

}

/*
 * "최종 미선정" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btn10 = e.control;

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

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btn11 = e.control;

    util.Msg.confirm(app, "결정 보류를 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0602");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "15");

        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");

}

/*
 * "심사포기" 버튼(btnAdd13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd13Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd13 = e.control;

    util.Msg.confirm(app, "심사포기를 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "05");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0501");
        util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_NOAP_CS_SE_CD", "11");

        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");

}

/*
 * 사용자 정의 컨트롤에서 addBtn-Click 이벤트 발생 시 호출.
 * 옵션으로 추가한 버튼의 클릭 이벤트
 */
function onComFormTitle3AddBtnClick(e) {
    var comFormTitle3 = e.control;

    var sTrprInfoNo = util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_INFO_NO");

    if (ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    //처리구분(READ:사진만 확인가능, WRITE:사진등록 가능)
    var initValue = {
        "ATFINO": util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_PHOTO_ATFINO"),
        "PRCS_SE": sPrcsSe
    };

    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprPhotoRegPop", "대상자사진", 260, 295, function(e) {
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        if (returnValue != null) {
            if (!app.lookup("dmAplCntDtl").getValue("TRPR_PHOTO_ATFINO")) {
                app.lookup("dmAplCntDtl").setValue("TRPR_PHOTO_ATFINO", returnValue["atfino"]);
                util.Submit.send(app, "subUpdateTrprPhoto", function(pbSuccess) {});
            }
        }
    }, initValue);

//    console.log("대상자정보번호 : " + sTrprInfoNo);
//    console.log("대상자첨부파일번호 : " + app.lookup("dmAplCntDtl").getValue("TRPR_PHOTO_ATFINO"));
}

/*
 * "서류보기" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e) {
    var btn19 = e.control;

    var initValue = {
        "TRPR_INFO_NO": util.DataMap.getValue(app, "dmSearch", "TRPR_INFO_NO"),
        "APLY_RCPT_SN": util.DataMap.getValue(app, "dmSearch", "APLY_RCPT_SN"),
    }

    util.Dialog.open(app, "app/csemd/srnggrdngmng/srnggrdng/intrvwGrdngPop", "면접심사채점표", 1000, 1000, function( /*cpr.events.CUIEvent*/ e) {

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
 * "첨부파일" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e) {
    var btn15 = e.control;

    if (stateLclas == "" && stateSclas == "") {
        util.Msg.alert(app, "신청서 정보 최초 1회 저장 후 \n선택 첨부 가능 합니다.");
        return false;
    }

    var initValue = {
        "atfino": app.lookup("dmAplCntDtl").getValue("APLY_PAPERS_ATFINO")
    };

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileMultiPopup", "파일 멀티 팝업", 680, 340, function(e) {

        var dialog = e.control;

        if (dialog.returnValue != null) {
            var returnValue = dialog.returnValue["atfino"];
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
 * Tab 메뉴 신청서류 > "서류작성" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e) {
    var btn16 = e.control;

    //    stateLclas = "03";
    //    console.log("stateLclas = " + stateLclas);
    //    console.log("stateSclas = " + stateSclas);

    //    if(stateLclas == "" && stateSclas == "" ){
    //        console.log("001 = ");
    //        util.Msg.alert(app, "2단계 신청 제출 단계시 \n선택 작성 가능 합니다.");
    //        return false;
    //    }else if(stateLclas == "01" || stateLclas == "02" ){
    //        console.log("002 = ");
    //        util.Msg.alert(app, "2단계 신청 제출 단계시 \n선택 작성 가능 합니다.");
    //        return false;
    //    }

    var initValue = {
        trprInfoNo: util.DataMap.getValue(app, "dmSearch", "TRPR_INFO_NO"),
        aplyRcptSn: util.DataMap.getValue(app, "dmSearch", "APLY_RCPT_SN")
    }

    util.Dialog.open(app, "app/csemd/mngrpage/aplcnttrprdtlinfomng/pop/ptcptReqstdMngrPop", "참가신청서", 1000, 1000, function( /*cpr.events.CUIEvent*/ e) {
        //    util.Dialog.open(app, "app/csemd/aplcntpage/aplcnttrprdtlinfomng/pop/ptcptReqstdAplcntPop", "참가신청서(신청자)", 1280, 600, function( /*cpr.events.CUIEvent*/ e) {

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

    // 관리자용
    //    util.Dialog.open(app, "app/csemd/mngrpage/aplcnttrprdtlinfomng/pop/ptcptReqstdMngrPop", "참가신청서 관리자용", 1280, 600, function(e){
    //
    //    });

}

/*
 * "면접장소 약도 및 셔틀탑승장소 보기" 버튼(btn17)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn17Click(e) {
    var btn17 = e.control;
    util.Dialog.open(app, "app/csemd/mngrpage/aplcnttrprmng/intrvwPlaceMapPop", "면접장소 약도 및 셔틀탑승장소", 940, 760, function( /*cpr.events.CUIEvent*/ e) {

    });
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
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDti3BeforeValueChange(e) {
    var dti3 = e.control;

    // 면접일자가 신청등록일자보다 작으면 안됩니다.
    var frstRegDt = util.DataMap.getValue(app, "dmAplCntDtl", "FRST_REG_DT"); // 신청일자
    var intrvwYmd = e.newValue; // 면접일자
    if (Number(intrvwYmd) < Number(frstRegDt)) {
        util.Msg.alert(app, "면접일자는 \n신청일보다 작을 수 없습니다.");
        e.preventDefault();
    }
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

/*
 * 마스크 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onMse_RRNOBlur2(e) {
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

/** 주민번호에서 생년월일을 확인하여 생년월일 8자리 return
 * @param {String} rrnoVal
 */
function rrnoBrdtChk(rrnoVal) {
    // 2022-10-11 YOO.CHI.HOON 성별체크하면서 추가 체크확인
    if (ValueUtil.isNull(rrnoVal)) return false;
    var trprBrdt = "";
    var year = 0;

    var sRrnoBrdtNum = rrnoVal.substring(0, 6); // 생년월일 6자리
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
    trprBrdt = year + sRrnoBrdtNum;

    return trprBrdt;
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

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb27SelectionChange(e) {
    var cmb27 = e.control;
    app.lookup("cmb28").selectItem(0);
}

/*
 * "서류보기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e) {
    var btn1 = e.control;

    var initValue = {
        trprInfoNo: util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_INFO_NO"),
        aplyRcptSn: util.DataMap.getValue(app, "dmAplCntDtl", "APLY_RCPT_SN"),
        ATFINO: util.DataMap.getValue(app, "dmAplCntDtl", "TRPR_PHOTO_ATFINO")
    }

    util.Dialog.open(app, "app/csemd/mngrpage/aplcnttrprdtlinfomng/pop/ptcptReqstdMngrPop", "참가신청서", 1500, 760, function( /*cpr.events.CUIEvent*/ e) {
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

            if (returnValue == "save") {
                isSave = true;
                doDtl("save");
            }
        }

    }, initValue);
}

/*
 * "예비자 선정" 버튼(btnAdd8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd8Click(e) {

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    util.Msg.confirm(app, "예비자 선정을 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "06");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0605");
        util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "02");

        util.Submit.addRequestData(app, "subPrgrsSttsStageUpdate", "dmDetail");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");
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

/*
 * "2차신청서반송" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click3(e){

    if(userInfo["MDFCN_BUTTON_USE_YN"] != "Y"){   // 수정 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }

    var btnAdd4 = e.control;

    util.Msg.confirm(app, "신청서 반송을 선택하셨습니다.\n처리하시겠습니까?", null, function() {

        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_SE_CD", "04");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_RCPT_SRNG_PRGRS_STTS_SE_CD", "0403");
        util.DataMap.setValue(app, "dmAplCntDtl", "APLY_CN_MDFCN_PSBLTY_YN", "Y");

        doPrgrsSttsStageUpdate();

    }, function() {}, "확인");
}
