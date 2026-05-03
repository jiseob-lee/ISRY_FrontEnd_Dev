/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 :
 * [일자, 수정자] 내용
 * [2022.6.28, Kim MyeongHee] 디자인수정
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();
var instNm = util.Auth.getUserInfo(app, "INST_NM");              // 지역코드

var caseMngNo = "";
var caseMngOdrno = "";
var gSchlSeCd = "";

//오늘날짜 설정
var sFormat      = app.getAppProperty("format");
var sTodayDate   = moment().format(sFormat);
var sToday       = sTodayDate.substring(0,4)+sTodayDate.substring(5,7)+sTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)

var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var clinicType = "0";
var clinicYn = false; // 클리닉 활성화 validate 용도.


//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doOnLoad(psStatus){

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
//            util.Msg.notify(app, "INF-M001");

            //설문지템프관리번호 초기 세팅
//            var dsSrvyParam = app.lookup("dsSrvyParam");
//            var dsQustnbKnd = app.lookup("dsQustnbKnd");
//
//            dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"));
//            dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
//            dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));

            doList();

            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {

            getCrisisScrenn(); //위기스크리닝정보
            getMediaInfo(); //미디어과의존 정보
			setVisibleClinicControl(clinicType); // 집중클리닉 컨트롤.
            // 실시여부 및 응답일자 추가로 인해 생성 20230509 Taesoo Song.
            getSrvyRspns();

            util.Tab.setSelectedTabItemById(app, "tabContents", 1);
            util.Control.redraw(app, "grpData");

            getSrvyResult();  //설문정보
        }
    });
}

/**
 * 위기스크리닝 정보
 */
function getCrisisScrenn() {

    var dsList = app.lookup("dsList");
    if(dsList.getRowCount() == 0){
        //dsList.addRow();
        //dsList.setValue(0, "CASE_MNG_NO", caseMngNo);
        //dsList.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);
    } else {
        var dmList = app.lookup("dmList");

        for(var i = 0; i < dsList.getRowCount(); i++){
            dmList.setValue(dsList.getValue(i, "CRISIS_SCRENN_SCORE_SE_CD"), dsList.getValue(i, "CRISIS_SCRENN_EVL_SCORE"));
        }
    }

    var dsList2 = app.lookup("dsList2");
    if(dsList2.getRowCount() == 0){
        dsList2.addRow();
        dsList2.setValue(0, "CRISIS_SCRENN_SE_CD", getGrade());
        util.Control.setReadOnly(app, false, "cmbCrisisScrenn");
    } else {
        util.Control.setReadOnly(app, true, "cmbCrisisScrenn");
    }

}


/**
 * 미디어과의존 정보
 */
function getMediaInfo() {
    var dsList3 = app.lookup("dsList3");
    if(dsList3.getRowCount() == 0){
        util.Tab.setVisibleTabItem(app, "tabContents", 3, false);
        util.Control.setVisible(app, true, ["grpMediaYn"]);  //미디어과의존 대상자 직접등록
    } else {
        util.Tab.setVisibleTabItem(app, "tabContents", 3, true);
        util.Control.setVisible(app, false, ["grpMediaYn"]);  //미디어과의존 대상자 직접등록
        if (dsList3.getValue(0, "LINK_TYPE_SE_CD") != "10") {
            util.Control.setVisible(app, true, ["grpCont5"]);  //
            util.Control.setVisible(app, false, ["grpCont10"]);  //
            util.Control.setReadOnly(app, true, ["ipbRelaInstNm"]);  //의뢰기관명

            var grpLayout = app.lookup("grpMediaaDgdgr").getLayout();
            if (dsList3.getValue(0, "SCHL_SE_CD") == "1") {
                grpLayout.setColumnVisible(8, true);  //초등학교 추가심리검사
                grpLayout.setColumnVisible(7, false);  //중고등 추가심리검사
            } else {
                grpLayout.setColumnVisible(7, true);  //중고등 추가심리검사
                grpLayout.setColumnVisible(8, false);  //초등학교 추가심리검사
            }
        } else {   //직접등록
            util.Control.setVisible(app, false, ["grpCont5"]);  //
            util.Control.setVisible(app, true, ["grpCont10"]);  //
            util.Control.setReadOnly(app, false, ["ipbRelaInstNm"]);  //의뢰기관명

            var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
            if (dsDgnssScoreList.getRowCount() > 0) {
                if (ValueUtil.isNull(dsDgnssScoreList.getValue(0, "DGNSS_SCORETOT"))) {
                    dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", dsList3.getValue(0, "BEFFAT_INTNET_DGNSS_SE_CD"));
                }

                if (ValueUtil.isNull(dsDgnssScoreList.getValue(1, "DGNSS_SCORETOT"))) {
                    dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", dsList3.getValue(0, "BEFFAT_SMRTP_DGNSS_SE_CD"));
                }
            }

            var dsInfantChilList = app.lookup("dsInfantChilList");
            if (dsInfantChilList.getRowCount() > 0) {
                if (ValueUtil.isNull(dsInfantChilList.getValue(0, "DGNSS_SCORETOT"))) {
                    dsInfantChilList.setValue(0, "DGNSS_SCOREAR", dsList3.getValue(0, "BEFFAT_CHILDR_DGNSS_SE_CD"));
                }
            }

            var dsCyberGambleList = app.lookup("dsCyberGambleList");
            if (dsCyberGambleList.getRowCount() > 0) {
                if (ValueUtil.isNull(dsCyberGambleList.getValue(0, "DGNSS_SCORETOT"))) {
                    dsCyberGambleList.setValue(0, "DGNSS_SCOREAR", dsList3.getValue(0, "BEFFAT_GAMBLE_DGNSS_SE_CD"));
                }
            }
        }
    }

}

/**
 * 실시여부 및 응답일자 추가
 */
function getSrvyRspns() {

    var dsList2 = app.lookup("dsList2");
    var dsSrvyRspnsInfo = app.lookup("dsSrvyRspnsInfo");

    var dsSrvyRspnsInfo = app.lookup("dsSrvyRspnsInfo");
    if(dsSrvyRspnsInfo.getRowCount() == 0){
        dsSrvyRspnsInfo.addRow();
        // 위기스크리닝.
        if (ValueUtil.isNull(dsList2.getValue(0, "RISK_FCTR_SUM_SCORE"))){
            dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN", "N");
        } else {
            dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN", "Y");
            if (ValueUtil.isNull(dsSrvyRspnsInfo.getValue(0 ,"SRVY_RSPNS_YMD"))) {
                dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD" , sToday);
            }
        }
    }

    if(ValueUtil.isNull(dsSrvyRspnsInfo.getValue(0, "SRVY_ENFORC_YN"))){
        dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN", "N");
        dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD", sToday);
    }

    if(ValueUtil.isNull(dsSrvyRspnsInfo.getValue(0, "SRVY_ENFORC_YN1"))){
        dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN1", "N");
        dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD1", sToday);
    }
}


/**
 * 설문결과 - 위기요인, 위험요인, 서비스평가
 * @param
 */
function getSrvyResult(){

    var dmSearch = app.lookup("dmSearch");
    var dsList2 = app.lookup("dsList2");
    var dsQustnbKnd = app.lookup("dsQustnbKnd");
    var dsSrvyParam = app.lookup("dsSrvyParam");

    var crisisScrenn = dsList2.getValue(0, "CRISIS_SCRENN_SE_CD");

    dmSearch.setValue("CASE_MNG_NO", caseMngNo);
    dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);

    setGrpCrisisScrenn(crisisScrenn); //학년에 따른 화면 표시

    if (crisisScrenn == "1") { //초등학교 4학년 이하
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
        dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"));
    } else {
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE3"));
        dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE4"));
    }

    dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"));

    util.Submit.send(app, "subList3", function(pbSuccess) {
        if (pbSuccess) {

            var dsSrvySrvc = app.lookup("dsSrvySrvc");
            for (var i = 0; i < dsSrvySrvc.getRowCount(); i++) {
                var optRspns = app.lookup("optRspns" + (i+1).toString());
                optRspns.value = dsSrvySrvc.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
            }

        }

        var dsSrvyRspnsInfo = app.lookup("dsSrvyRspnsInfo");
        // 청소년안전성평가
        if(ValueUtil.isNull(dsSrvySrvc.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN1", "N");
            if (ValueUtil.isNull(dsSrvyRspnsInfo.getValue(0 ,"SRVY_RSPNS_YMD1"))) {
                dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD1" , null);
            }
        } else {
            dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN1", "Y");
        }
		if ("tssong" != userId && "mogefsystem" != userId  ) {
        	util.Control.setVisible(app, false,  ["btnCrisisScrenn3", "btnCrisisScrenn4", "btnSrvcEvl2", "grp3", "btnSrvcEvl4", "btnSrvcEvl6"]);
        }
        util.Control.redraw(app, "grpData");

    });
}


/**
 * 학년에 따라 위기스크리닝 화면 setting
 * @param String psType
 */
function setGrpCrisisScrenn(psType){

    if (psType == "1") {
        util.Control.setVisible(app, true,  ["grpCrisisScrenn"]);  //초등학교 4학년이하용
        util.Control.setVisible(app, false,  ["grpCrisisScrenn2"]);  //초등학교 5학년이상용
    } else {
        util.Control.setVisible(app, false,  ["grpCrisisScrenn"]);  //초등학교 4학년이하용
        util.Control.setVisible(app, true,  ["grpCrisisScrenn2"]);  //초등학교 5학년이상용
    }

}

/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String msCrudType : READ, UPDATE, CREATE
 */
function setDtlStts(msCrudType){

    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnCrisisScrenn", "btnCrisisScrenn3", "btnCrisisScrenn4", "btnSrvcEvl2", "btnSrvcEvl", "btnSrvcEvlYngbgs", "btnPtcptnAtfino", "btnCnterAtfino"]);//버튼제어
        util.Control.setEnable(app, false, ["btnIntnetSlf", "btnIntnetObsrvr", "btnSmrtpSlf", "btnSmrtpObsrvr",  "btnChildr", "btnGamble"]);//버튼제어
        util.Control.setEnable(app, false, ["btnSrvcEvl3", "btnSrvcEvl4", "btnSrvcEvl5", "btnSrvcEvl6"]);//버튼제어
        util.Control.setEnable(app, false, ["btnCnterAtfino2"]);//버튼제어
    } else if(msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnCrisisScrenn", "btnCrisisScrenn3", "btnCrisisScrenn4", "btnSrvcEvl2", "btnSrvcEvl", "btnSrvcEvlYngbgs", "btnPtcptnAtfino", "btnCnterAtfino"]);//버튼제어
        util.Control.setEnable(app, true, ["btnIntnetSlf", "btnIntnetObsrvr", "btnSmrtpSlf", "btnSmrtpObsrvr",  "btnChildr", "btnGamble"]);//버튼제어
        util.Control.setEnable(app, true, ["btnSrvcEvl3", "btnSrvcEvl4", "btnSrvcEvl5", "btnSrvcEvl6"]);//버튼제어
        util.Control.setEnable(app, true, ["btnCnterAtfino2"]);//버튼제어
    }

}
exports.setDtlStts = setDtlStts;

/**
 * 집중클리닉 호출 여부 구분.
 * @param {any} poData1 자살 : 1 , 비자살적 자해 : 2 , 자살과 비자살적 자해 : 3 Control
 */
function callCnctrClinic(poData1) {
	clinicType = poData1;

	setVisibleClinicControl(clinicType);
}
exports.callCnctrClinic = callCnctrClinic;

/**
 * 대상자 정보로 미디어 정보를 가져온다.
 * @param paData1 대상자정보번호
 */

function initCall(poData1) { //대상자선택후 호출

    var dmParam = app.lookup("dmParam");
    var dmListParam = app.lookup("dmListParam");
    dmParam.setValue("TRPR_INFO_NO", poData1);

    dmListParam.setValue("TRPR_INFO_NO", poData1);

    util.Submit.send(app, 'subList4', function(pbSuccess) {
        if (pbSuccess) {
//            util.Msg.notify(app, "INF-M001");

            var dsList2 = app.lookup("dsList2");
            if(dsList2.getRowCount() == 0){
                dsList2.addRow();
            }

            if (getGrade() == "1") {  //default =
                app.lookup("cmbCrisisScrenn").value = "1"; //초등학교 4학년이하 용
            } else {
                app.lookup("cmbCrisisScrenn").value = "2"; //초등학교 5학년이상 용
            }

            setGrpCrisisScrenn(app.lookup("cmbCrisisScrenn").value); //학년에 따른 화면 표시

            var dsList3 = app.lookup("dsList3");
            if (dsList3.getRowCount() == 0) {
                util.Tab.setVisibleTabItem(app, "tabContents", 3, false);
                util.Control.setVisible(app, true, ["grpMediaYn"]);  //미디어과의존 대상자 직접등록
                util.Control.setVisible(app, false, ["grpCont5"]);  //
                util.Control.setVisible(app, true, ["grpCont10"]);  //직접등록
            } else {
                util.Tab.setVisibleTabItem(app, "tabContents", 3, true);
                util.Control.setVisible(app, false, ["grpMediaYn"]);  //미디어과의존 대상자 직접등록
                util.Control.setVisible(app, true, ["grpCont5"]);  //
                util.Control.setVisible(app, false, ["grpCont10"]);  //직접등록

                var grpLayout = app.lookup("grpMediaaDgdgr").getLayout();
                if (dsList3.getValue(0, "SCHL_SE_CD") == "1") {
                    grpLayout.setColumnVisible(8, true);  //초등학교 추가심리검사
                    grpLayout.setColumnVisible(7, false);  //중고등 추가심리검사
                } else {
                    grpLayout.setColumnVisible(7, true);  //중고등 추가심리검사
                    grpLayout.setColumnVisible(8, false);  //초등학교 추가심리검사
                }

                var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
                if (dsDgnssScoreList.getRowCount() > 0) {
                    dsList3.setValue(0, "BEFFAT_INTNET_DGNSS_SE_CD", dsDgnssScoreList.getValue(0, "DGNSS_SCOREAR"));
                    dsList3.setValue(0, "BEFFAT_SMRTP_DGNSS_SE_CD", dsDgnssScoreList.getValue(1, "DGNSS_SCOREAR"));
                }

                var dsInfantChilList = app.lookup("dsInfantChilList");
                if (dsInfantChilList.getRowCount() > 0) {
                    dsList3.setValue(0, "BEFFAT_CHILDR_DGNSS_SE_CD", dsInfantChilList.getValue(0, "DGNSS_SCOREAR"));
                }

                var dsCyberGambleList = app.lookup("dsCyberGambleList");
                if (dsCyberGambleList.getRowCount() > 0) {
                    dsList3.setValue(0, "BEFFAT_GAMBLE_DGNSS_SE_CD", dsCyberGambleList.getValue(0, "DGNSS_SCOREAR"));
                }
            }

            util.Control.redraw(app, "grpData");
        }

    });

}
exports.initCall = initCall;


/**
 * 5학년이상 유무 판단
 * @param
 */
function getGrade() {

    var trprBrthYear = "";
    //오늘날짜 설정
    var toYear = moment().format("YYYY");

    //대상자기본정보  생년월일
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsDetailInfo") {
                trprBrthYear  = ctrl.getValue(0, "TRPR_BRTH_YMD").substring(0, 4);
            }
        }
    });

    var agea = ValueUtil.fixNumber(toYear) - ValueUtil.fixNumber(trprBrthYear) + 1; //년나이

    if (agea >= 14) {
        gSchlSeCd = "2";
    } else {
        gSchlSeCd = "1";
    }

    if (agea >= 12) { //5학년이상
        return "2";
    }  else {
        return "1";
    }
}

/**
 * 대상자기본정보 가져오기
 * @param
 */
function getTrprInfoNo() {

    var trprInfoNo = "";
    //오늘날짜 설정
    var toYear = moment().format("YYYY");

    //대상자기본정보  생년월일
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsDetailInfo") {
                trprInfoNo  = ctrl.getValue(0, "TRPR_INFO_NO");
            }
        }
    });

    return trprInfoNo;
}

/**
 * 사례정보 조회
 * @param poData1, poData2 : 사례관리번호, 사례관리차수
 */

function callList(poData1, poData2){

    util.DataSet.clear(app, "dsList");
    util.DataSet.clear(app, "dsList2");
    util.DataSet.clear(app, "dsList3");
    util.DataMap.clear(app, "dmList");
    util.DataMap.clear(app, "dsDgnssScoreList");
    util.DataMap.clear(app, "dsInfantChilList");
    util.DataMap.clear(app, "dsCyberGambleList");

    //clear
    for (var i = 0; i < 25; i++) {
        var optRspns = app.lookup("optRspns" + (i+1).toString());
        optRspns.value = "";;
    }

    caseMngNo = poData1;
    caseMngOdrno = poData2;
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO", poData1); // 사례관리번호
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);

    doOnLoad();

    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");

    setDtlStts(msCrudType);

}
exports.callList = callList;

/**
 * 저장시 validation check
 * @param
 */
function chkVal(){

    var dsList2 = app.lookup("dsList2"); //위기스크리닝
    var dsList3 = app.lookup("dsList3"); //미디어과의존
    var rdbEnforcYn2 = app.lookup("rdbEnforcYn2"); // 위기스크리닝
    if (rdbEnforcYn2.value == "Y") {
        if(ValueUtil.isNull(dsList3.getValue(0, "LINK_TYPE_SE_CD")) &&
           ValueUtil.isNull(dsList2.getValue(0, "RISK_FCTR_SUM_SCORE"))){
            util.Msg.alert(app, "위기스크리닝 결과입력은 필수입니다.");
            return false;
        }
    }

    var rdbEnforcYn = app.lookup("rdbEnforcYn"); // 청소년안전망효과성평가
    var dsSrvySrvc = app.lookup("dsSrvySrvc");
    if (rdbEnforcYn.value == "Y") {
        if(ValueUtil.isNull(dsList3.getValue(0, "LINK_TYPE_SE_CD")) &&
           ValueUtil.isNull(dsSrvySrvc.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            util.Msg.alert(app, "청소년안전망효과성평가는  필수입니다.");
            return false;
        }
    }


    if (!ValueUtil.isNull(dsList3.getValue(0, "LINK_TYPE_SE_CD"))) {

        if(ValueUtil.isNull(dsList3.getValue(0, "RELA_INST_NM"))){
            util.Msg.alert(app, "미디어과의존  \n 의뢰기관명은 필수 입력입니다.");
            return false;
         }

        if(ValueUtil.isNull(dsList3.getValue(0, "TRPR_CHAR_SE_CD"))){
            util.Msg.alert(app, "미디어과의존  \n 대상자특성을 필수적으로 선택해야 합니다.");
            return false;
         }

        var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
        if (dsDgnssScoreList.getRowCount() > 0) {   //인터넷진단 등록여부
	        if(ValueUtil.isNull(dsList3.getValue(0, "BEFFAT_INTNET_DGNSS_SE_CD"))){
	            util.Msg.alert(app, "미디어 과의존 위험도(사전) \n 인터넷과의존을 필수적으로 선택해야 합니다.");
	            return false;
	         }
		}

        if (dsDgnssScoreList.getRowCount() > 1) {   //스마트폰진단 등록여부
            if(ValueUtil.isNull(dsList3.getValue(0, "BEFFAT_SMRTP_DGNSS_SE_CD"))){
                util.Msg.alert(app, "미디어 과의존 위험도(사전) \n 스마트폰과의존을 필수적으로 선택해야 합니다.");
                return false;
             }
        }

        if (dsDgnssScoreList.getRowCount() > 2) {   //관찰자진단 등록여부
            if (!ValueUtil.isNull(dsDgnssScoreList.getValue(2, "DGNSS_SCOREAR")) &&
                 ValueUtil.isNull(dsDgnssScoreList.getValue(3, "DGNSS_SCOREAR"))) {
                util.Msg.alert(app, "미디어 과의존 위험도(사전) \n 스마트폰과의존 관찰자진단을 입력해주세요.");
                return false;
            }

            if (!ValueUtil.isNull(dsDgnssScoreList.getValue(3, "DGNSS_SCOREAR")) &&
                ValueUtil.isNull(dsDgnssScoreList.getValue(2, "DGNSS_SCOREAR"))) {
                util.Msg.alert(app, "미디어 과의존 위험도(사전) \n 인터넷과의존 관찰자진단을 입력해주세요.");
                return false;
            }
        }

        if(ValueUtil.isNull(dsList3.getValue(0, "ADDTNG_TRL_INSP_ENFORC_YN"))){
            dsList3.setValue(0, "ADDTNG_TRL_INSP_ENFORC_YN", "N");
        }

        if(ValueUtil.isNull(dsList3.getValue(0, "ADDTNG_INSP_PTCPTN_YN"))){
            dsList3.setValue(0, "ADDTNG_INSP_PTCPTN_YN", "N");
        }

        if(ValueUtil.isNull(dsList3.getValue(0, "CNTER_ADDTNG_INSP_YN"))){
            dsList3.setValue(0, "CNTER_ADDTNG_INSP_YN", "N");
        }

        var dsInfantChilList = app.lookup("dsInfantChilList");
        if (dsInfantChilList.getRowCount() > 0 && dsList3.getValue(0, "LINK_TYPE_SE_CD") == "07") {
            if(ValueUtil.isNull(dsList3.getValue(0, "BEFFAT_CHILDR_DGNSS_SE_CD"))){
                util.Msg.alert(app, "초1미디어를 필수적으로 선택해야 합니다.");
                return false;
             }
        }
//
//        var dsCyberGambleList = app.lookup("dsCyberGambleList");
//        if (dsCyberGambleList.getRowCount() > 0) {
//            if(ValueUtil.isNull(dsList3.getValue(0, "BEFFAT_GAMBLE_DGNSS_SE_CD"))){
//            util.Msg.alert(app, "사이버도박을 필수적으로 선택해야 합니다.");
//                return false;
//             }
//        }

//        if(ValueUtil.isNull(dsList3.getValue(0, "MDLRT_SPRT_YN"))){
//            dsList3.setValue(0, "MDLRT_SPRT_YN", "N");
//        }
    }

    var dsList = app.lookup("dsList");
    var dmList = app.lookup("dmList");
    var dmColumn = dmList.getColumnNames();
    var j = 0;
    for(var i = 0; i < dmColumn.length; i++){
        if(!ValueUtil.isNull(dmList.getValue(dmColumn[i]))){
            console.log("CRISIS_SCRENN_SCORE_SE_CD" + dmColumn[i]);
            var newRowData = {
                "CASE_MNG_NO": caseMngNo,
                "CASE_MNG_ODRNO": caseMngOdrno,
                "CRISIS_SCRENN_SCORE_SE_CD": dmColumn[i],
                "CRISIS_SCRENN_EVL_SCORE": dmList.getValue(dmColumn[i])
            };
            dsList.insertRowData(j, false, newRowData);
            j++;
        }
    }

    //console.log("dsList = ", dsList.getRowDataRanged());
    //console.log("dsList2 = ", dsList2.getRowDataRanged());
    //console.log("dsList3 = ", dsList3.getRowDataRanged());

//    var dsSrvyRisk = app.lookup("dsSrvyRisk");
//    var dsSrvyRelmRisk = app.lookup("dsSrvyRelmRisk");
//    var dsSrvyCrisis = app.lookup("dsSrvyCrisis");
//    var dsSrvyRelmCrisis = app.lookup("dsSrvyRelmCrisis");
//    var dsSrvySrvc = app.lookup("dsSrvySrvc");
//    var dsSrvyRelmSrvc = app.lookup("dsSrvyRelmSrvc");

//    console.log("dsSrvyRisk = ", dsSrvyRisk.getRowDataRanged());
//    console.log("dsSrvyRelmRisk = ", dsSrvyRelmRisk.getRowDataRanged());
//    console.log("dsSrvyCrisis = ", dsSrvyCrisis.getRowDataRanged());
//    console.log("dsSrvyRelmCrisis = ", dsSrvyRelmCrisis.getRowDataRanged());
//    console.log("chkval dsSrvySrvc = ", dsSrvySrvc.getRowDataRanged());
//    console.log("dsSrvyRelmSrvc = ", dsSrvyRelmSrvc.getRowDataRanged());

    return true;
}
exports.chkVal = chkVal;



//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    app.lookup("cmbCrisisScrenn").value = "2"; //초등학교 4학년이하 용
    app.lookup("dsList").clearData();
    app.lookup("rdbAddTest").value = "N"; //추가심리검사실시여부
    app.lookup("rdbAddTestPtcptn").value = "N"; //검사참여
    app.lookup("rdbAddTestCnter").value = "N"; //센터실시
    app.lookup("rdbAddTestCnter2").value = "N"; //센터실시

    setGrpCrisisScrenn(app.lookup("cmbCrisisScrenn").value); //학년에 따른 화면 표시

    doOnLoad(true);  //등록/수정시 다르게 사용을 위해 fuction

}

/**
 * "결과입력" 버튼(btnCrisisScrenn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCrisisScrennClick(/* cpr.events.CMouseEvent */ e){
    /**
     * @type cpr.controls.Button
     */
    var btnCrisisScrenn = e.control;
    var dsSrvyRisk = app.lookup("dsSrvyRisk");  //위기스크리닝 위험요인 - 설문결과
    var dsSrvyCrisis = app.lookup("dsSrvyCrisis"); //위기스크리닝 위기요인 - 설문결과
    var cmbCrisisScrenn = app.lookup("cmbCrisisScrenn"); //위기스크리닝 타입
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbTmptMngNo1 = ""; //설문템프관리번호 - 위험요인
    var qustnbTmptMngNo2 = ""; //설문템프관리번호 - 위기요인
    var qustnbMngNo1 = ""; //설문지관리번호 - 위험요인
    var qustnbMngNo2 = ""; //설문지관리번호 - 위기요인

    var rdbEnforcYn2 = app.lookup("rdbEnforcYn2");

    if (rdbEnforcYn2.value != "Y") {
        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
        rdbEnforcYn2.focus();
        return false;
    }

    if (cmbCrisisScrenn.value == "1") {
        qustnbTmptMngNo1 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1");
        qustnbTmptMngNo2 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2");
    } else {
        qustnbTmptMngNo1 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE3");
        qustnbTmptMngNo2 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE4");
    }

    if (dsSrvyRisk.getRowCount() > 0 ) {
        qustnbMngNo1 = dsSrvyRisk.getValue(0, "QUSTNB_MNG_NO");
    }

    if (dsSrvyCrisis.getRowCount() > 0 ) {
        qustnbMngNo2 = dsSrvyCrisis.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO1": qustnbTmptMngNo1,
        "QUSTNB_TMPT_MNG_NO2": qustnbTmptMngNo2,
        "QUSTNB_MNG_NO1" : qustnbMngNo1,
        "QUSTNB_MNG_NO2" : qustnbMngNo2,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvyRisk" : dsSrvyRisk,
        "dsSrvyCrisis" : dsSrvyCrisis,
        "CRISIS_SCRENN_SE_CD" : cmbCrisisScrenn.value,
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/crisisScrennPopup", "위기스크리닝", 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {  //팝업 저장 버튼 클릭시
                //위험요인 설문  //설문지재생성 방지를 기능도 함
                app.lookup("dsSrvyRisk").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmRisk").build(voReturnVal.dsSrvyRelm.getRowDataRanged());
                app.lookup("dsSrvyCrisis").build(voReturnVal.dsList2.getRowDataRanged());
                app.lookup("dsSrvyRelmCrisis").build(voReturnVal.dsSrvyRelm2.getRowDataRanged());

                //위기스크리닝결과-점수
                var dmList = app.lookup("dmList");
                var voDmList = voReturnVal.dmList;

                var voDmColumn = voDmList.getColumnNames();
                var j = 0;
                for (var i = 0; i < voDmColumn.length; i++){
                    if (!ValueUtil.isNull(voDmList.getValue(voDmColumn[i]))) {
                        dmList.setValue(voDmColumn[i], voDmList.getValue(voDmColumn[i]));
                    }
                }

                //위기스크리닝결과-결과
                var voDmList2 = voReturnVal.dmList2;
                var dsList2 = app.lookup("dsList2");

                dsList2.setValue(0, "RISK_FCTR_SUM_SCORE", voDmList2.getValue("RISK_FCTR_SUM_SCORE"));
                dsList2.setValue(0, "RISK_FCTR_DGREE_SE_CD", voDmList2.getValue("RISK_FCTR_DGREE_SE_CD"));
                dsList2.setValue(0, "CRISIS_PROBM_SUM_SCORE", voDmList2.getValue("CRISIS_PROBM_SUM_SCORE"));
                dsList2.setValue(0, "CRISIS_PROBM_DGREE_SE_CD", voDmList2.getValue("CRISIS_PROBM_DGREE_SE_CD"));
                dsList2.setValue(0, "GNRLZ_CRISIS_DGREE_SE_CD", voDmList2.getValue("GNRLZ_CRISIS_DGREE_SE_CD"));

                util.Control.redraw(app, "grpCaseInfo1");
                util.Control.redraw(app, "grpCaseCommnsInfo");
            }
        }
    }, initValue);

}


/**
 * "결과입력" 버튼(btnSrvcEvl)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSrvcEvlClick(/* cpr.events.CMouseEvent */ e){
    /**
     * @type cpr.controls.Button
     */
    var btnSrvcEvl = e.control;

    var rdbEnforcYn = app.lookup("rdbEnforcYn");

    if (rdbEnforcYn.value != "Y") {
        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
        rdbEnforcYn.focus();
        return false;
    }

    var dsSrvySrvc = app.lookup("dsSrvySrvc");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvySrvc.getRowCount() > 0 ) {
        qustnbMngNo = dsSrvySrvc.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvySrvc,
        "QUSTNB_TMPT_NM": "서비스평가-사전검사",
        "QUSTNB_NM": "서비스평가",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", "서비스평가-사전검사", 1200, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optRspns" + (i+1).toString());

                    optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }

                //위험요인 설문
                app.lookup("dsSrvySrvc").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmSrvc").build(voReturnVal.ds2.getRowDataRanged());
            }

        }

    }, initValue);

}

/**
 * "테스트" 버튼(btnCrisisScrenn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCrisisScrenn2Click(/* cpr.events.CMouseEvent */ e){
    /**
     * @type cpr.controls.Button
     */
    var btnCrisisScrenn2 = e.control;

    var dsList2 = app.lookup("dsList2");
    console.log(dsList2.getRowCount());

    dsList2.setValue(0, "RISK_FCTR_SUM_SCORE", "22");
    dsList2.setValue(0, "RISK_FCTR_DGREE_SE_CD", "1");
    dsList2.setValue(0, "CRISIS_PROBM_SUM_SCORE", "32");
    dsList2.setValue(0, "CRISIS_PROBM_DGREE_SE_CD", "1");
    dsList2.setValue(0, "GNRLZ_CRISIS_DGREE_SE_CD", "1");


    var dsSrvyRisk = app.lookup("dsSrvyRisk");
    var dsSrvyRelmRisk = app.lookup("dsSrvyRelmRisk");
    var dsSrvyCrisis = app.lookup("dsSrvyCrisis");
    var dsSrvyRelmCrisis = app.lookup("dsSrvyRelmCrisis");
    var dsSrvySrvc = app.lookup("dsSrvySrvc");
    var dsSrvyRelmSrvc = app.lookup("dsSrvyRelmSrvc");

    console.log("dsSrvyRisk = ", dsSrvyRisk.getRowDataRanged());
    console.log("dsSrvyRelmRisk = ", dsSrvyRelmRisk.getRowDataRanged());
    console.log("dsSrvyCrisis = ", dsSrvyCrisis.getRowDataRanged());
    console.log("dsSrvyRelmCrisis = ", dsSrvyRelmCrisis.getRowDataRanged());
    console.log("dsSrvySrvc = ", dsSrvySrvc.getRowDataRanged());
    console.log("dsSrvyRelmSrvc = ", dsSrvyRelmSrvc.getRowDataRanged());

    var dmList = app.lookup("dmList");
    dmList.setValue("02", "55");
    util.Control.redraw(app, "grp16");
    util.Control.redraw(app, "grp4");


//    var btnCrisisScrenn2 = e.control;
//    var dmList = app.lookup("dmList");
//    dmList.setValue("01", "30");
//    dmList.setValue("03", "50");
//    var dsList2 = app.lookup("dsList2");
//    dsList2.addRow();
//    dsList2.setValue(0, "RISK_FCTR_SUM_SCORE", "80");
//    util.Control.redraw(app, "grp16");

}

/**
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCrisisScrennSelectionChange(e){
    var cmbCrisisScrenn = e.control;

    setGrpCrisisScrenn(cmbCrisisScrenn.value);

    app.lookup("dmList").clear();
//    app.lookup("dsList2").clearData();
    app.lookup("dsSrvyRisk").clear();
    app.lookup("dsSrvyRelmRisk").clear();
    app.lookup("dsSrvyCrisis").clear();
    app.lookup("dsSrvyRelmCrisis").clear();

    var dsList2 = app.lookup("dsList2");
    dsList2.setValue(0, "RISK_FCTR_SUM_SCORE", "");
    dsList2.setValue(0, "RISK_FCTR_DGREE_SE_CD", "");
    dsList2.setValue(0, "CRISIS_PROBM_SUM_SCORE", "");
    dsList2.setValue(0, "CRISIS_PROBM_DGREE_SE_CD", "");
    dsList2.setValue(0, "GNRLZ_CRISIS_DGREE_SE_CD", "");

    util.Control.redraw(app, "grpCaseInfo1");

}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 위기스크리닝
 */
function onRdbEnforcYn2SelectionChange(e){
    var rdbEnforcYn2 = e.control;
    var rdb2 = app.lookup("rdbEnforcYn2");
    var dsSrvyRspnsInfo = app.lookup("dsSrvyRspnsInfo");
    var dsList2 = app.lookup("dsList2");
    if (rdb2.value == "Y") {
        util.Control.setReadOnly(app, false, "dti5");
        dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD", sToday);
    } else {
        if (ValueUtil.isNull(dsList2.getValue(0, "RISK_FCTR_SUM_SCORE"))){
            util.Control.setReadOnly(app, true, "dti5");
            dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD", null);
        } else {
            dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN", "Y");
            util.Msg.alert(app, "위기스크리닝을 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;
        }
    }

    util.Control.redraw(app, "grpCaseInfo1");
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 청소년 안전망 효과성 평가
 */
function onRdbEnforcYnSelectionChange(e){
    var rdbEnforcYn = e.control;

    var rdb2 = app.lookup("rdbEnforcYn");
    var dsSrvyRspnsInfo = app.lookup("dsSrvyRspnsInfo");
    var dsSrvySrvc = app.lookup("dsSrvySrvc");
    if (rdb2.value == "Y") {
        util.Control.setReadOnly(app, false, "dti2");
        dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD1", sToday);
    } else {
        if(ValueUtil.isNull(dsSrvySrvc.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            dsSrvyRspnsInfo.setValue(0, "SRVY_RSPNS_YMD1", null);
            util.Control.setReadOnly(app, true, "dti2");
        } else {
            dsSrvyRspnsInfo.setValue(0, "SRVY_ENFORC_YN1", "Y");
            util.Msg.alert(app, "청소년안전망효과성평가를 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;
        }
    }

    util.Control.redraw(app, "grpAsessRcord");

}

/*
 * "결과첨부" 버튼(btnPtcptnAtfino)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnPtcptnAtfinoClick(e){
    var btnPtcptnAtfino = e.control;

    var rdbAddTestPtcptn = app.lookup("rdbAddTestPtcptn");

    if (rdbAddTestPtcptn.value == "N") {
        util.Msg.alert(app, "검사참여를 예 일때 결과첨부가 가능 합니다.");
        return false;
    }

    var dsList3 = app.lookup("dsList3");

    var initValue = {
        "ATFINO": dsList3.getValue(0, "PTCPTN_ATFINO")
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/addTestResultPopup", "결과첨부-진단연계", 700, 200, function(e) {
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        if (returnValue != null) {

            dsList3.setValue(0, "PTCPTN_ATFINO", returnValue["atfino"]);

        }
    }, initValue);

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbAddTestPtcptnSelectionChange(e){
    var rdbAddTestPtcptn = e.control;

    if (rdbAddTestPtcptn.value == "N") {
        var dsList3 = app.lookup("dsList3");

        if (dsList3.getValue(0, "PTCPTN_ATFINO") != "") {
            util.Msg.confirm(app, "결과첨부파일이 삭제 됩니다.\n 계속 진행 하시겠습니까?", null, function() {
                dsList3.setValue(0, "PTCPTN_ATFINO", "");
            });
        }
    }

}

/*
 * "결과첨부" 버튼(btnCnterAtfino)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCnterAtfinoClick(e){
    var btnCnterAtfino = e.control;

    var rdbAddTestCnter = app.lookup("rdbAddTestCnter");

    if (rdbAddTestCnter.value == "N") {
        util.Msg.alert(app, "센터직접추가검사가 실시 일때 결과첨부가 가능 합니다.");
        return false;
    }

    var dsList3 = app.lookup("dsList3");

    var initValue = {
        "ATFINO": dsList3.getValue(0, "CNTER_ATFINO")
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/addTestResultPopup", "결과첨부-진단연계", 700, 200, function(e) {
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        if (returnValue != null) {

            dsList3.setValue(0, "CNTER_ATFINO", returnValue["atfino"]);

        }
    }, initValue);

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbAddTestCnterSelectionChange(e){
    var rdbAddTestCnter = e.control;

    if (rdbAddTestCnter.value == "N") {
        var dsList3 = app.lookup("dsList3");

        if (dsList3.getValue(0, "CNTER_ATFINO") != "") {
            util.Msg.confirm(app, "결과첨부파일이 삭제 됩니다.\n 계속 진행 하시겠습니까?", null, function() {
                dsList3.setValue(0, "CNTER_ATFINO", "");
            });
        }
    }

}

/*
 * "자가진단 등록" 버튼(btnIntnetSlf)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIntnetSlfClick(e){
    var btnIntnetSlf = e.control;

    var dsList3 = app.lookup("dsList3"); //인터넷대상자
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"),
        "SCHL_SE_CD" : ValueUtil.isNull(dsList3.getValue(0, "SCHL_SE_CD")) ? gSchlSeCd :dsList3.getValue(0, "SCHL_SE_CD"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 0
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/kInspPopup", "인터넷자가진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsDgnssScoreList.setValue(0, columnNames[i+2], rspnsValue);
                }

                dsDgnssScoreList.setValue(0, "DGNSS_EXMN_SE_CD", "1");
                dsDgnssScoreList.setValue(0, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", voReturnVal.intnetResult);

                if (ValueUtil.isNull(dsList3.getValue(0, "SCHL_SE_CD"))) {
                    dsList3.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);
                }

                app.lookup("rdbIntnetAddc2").value = voReturnVal.intnetResult; //인터넷진단결과

                util.Control.redraw(app, "grp1");
            }

        }

    }, initValue);

}

/*
 * "관찰자진단등록" 버튼(btnIntnetObsrvr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIntnetObsrvrClick(e){
    var btnIntnetObsrvr = e.control;

    var dsList3 = app.lookup("dsList3"); //인터넷대상자
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    console.log("학교구분코드 " + dsList3.getValue(0, "SCHL_SE_CD"));
    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"),
        "SCHL_SE_CD" : ValueUtil.isNull(dsList3.getValue(0, "SCHL_SE_CD")) ? gSchlSeCd :dsList3.getValue(0, "SCHL_SE_CD"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 2
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/kObsrvrPopup", "인터넷관찰자진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                if (dsDgnssScoreList.getRowCount() < 3) {
                    dsDgnssScoreList.addRow();
                    dsDgnssScoreList.addRow();
                    dsDgnssScoreList.setValue(3, "DGNSS_EXMN_SE_CD", "4");
                    dsDgnssScoreList.setRowState(2, cpr.data.tabledata.RowState.UNCHANGED);
                    dsDgnssScoreList.setRowState(3, cpr.data.tabledata.RowState.UNCHANGED);
                }

                var columnNames = dsDgnssScoreList.getColumnNames();
                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsDgnssScoreList.setValue(2, columnNames[i+2], rspnsValue);

                }

                dsDgnssScoreList.setValue(2, "DGNSS_EXMN_SE_CD", "3");
                dsDgnssScoreList.setValue(2, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREAR", voReturnVal.intnetResult);

                if (ValueUtil.isNull(dsList3.getValue(0, "SCHL_SE_CD"))) {
                    console.log("dkfjsdl");
                    dsList3.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);
                }

                //app.lookup("rdbIntnetAddc").value = voReturnVal.intnetResult; //인터넷진단결과
                util.Control.redraw(app, "grp1");
            }

        }

    }, initValue);

}


/*
 * "자가진단 등록" 버튼(btnSmrtpSlf)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSmrtpSlfClick(e){
    var btnSmrtpSlf = e.control;

    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE2"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 1
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/sInspPopup", "스마트폰자가진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsDgnssScoreList.setValue(1, columnNames[i+2], rspnsValue);
                }

                dsDgnssScoreList.setValue(1, "DGNSS_EXMN_SE_CD", "2");
                dsDgnssScoreList.setValue(1, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", voReturnVal.intnetResult);

                app.lookup("rdbSmrtpAddc2").value = voReturnVal.intnetResult; //스마트폰진단결과
                util.Control.redraw(app, "grp1");
            }
        }

    }, initValue);

}


/*
 * "관찰자진단 등록" 버튼(btnSmrtpObsrvr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSmrtpObsrvrClick(e){
    var btnSmrtpObsrvr = e.control;

    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE2"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 3
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/sObsrvrPopup", "스마트폰관찰진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                if (dsDgnssScoreList.getRowCount() < 3) {
                    dsDgnssScoreList.addRow();
                    dsDgnssScoreList.addRow();
                    dsDgnssScoreList.setValue(2, "DGNSS_EXMN_SE_CD", "3");
                    dsDgnssScoreList.setRowState(2, cpr.data.tabledata.RowState.UNCHANGED);
                    dsDgnssScoreList.setRowState(3, cpr.data.tabledata.RowState.UNCHANGED);
                }

                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsDgnssScoreList.setValue(3, columnNames[i+2], rspnsValue);
                }

                dsDgnssScoreList.setValue(3, "DGNSS_EXMN_SE_CD", "4");
                dsDgnssScoreList.setValue(3, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREAR", voReturnVal.intnetResult);

                //app.lookup("rdbSmrtpAddc").value = voReturnVal.intnetResult; //스마트폰진단결과
                util.Control.redraw(app, "grp1");
            }
        }

    }, initValue);

}

/*
 * "관찰자진단 등록" 버튼(btnChildr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnChildrClick(e){
    var btnChildr = e.control;

    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsInfantChilList = app.lookup("dsInfantChilList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE3"),
        "dsInfantChilList" : dsInfantChilList
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/chidlrInspPopup", "초1 미디어 진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                if (dsInfantChilList.getRowCount() == 0) {
                    dsInfantChilList.addRow();
                    dsInfantChilList.setValue(0, "DGNSS_EXMN_SE_CD", "5");
                    dsInfantChilList.setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
                }

                var columnNames = dsInfantChilList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsInfantChilList.setValue(0, columnNames[i+2], rspnsValue);
                }

                dsInfantChilList.setValue(0, "DGNSS_EXMN_SE_CD", "5");
                dsInfantChilList.setValue(0, "DGNSS_SCORETOT", voReturnVal.srvyTotal);
                dsInfantChilList.setValue(0, "DGNSS_SCOREAR", voReturnVal.srvyResult);

                app.lookup("rdbChildrAddc2").value = voReturnVal.srvyResult; //초1 미디어 진단 결과
                util.Control.redraw(app, "grp1");
            }
        }

    }, initValue);

}


/*
 * "자가진단 등록" 버튼(btnGamble)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnGambleClick(e){
    var btnGamble = e.control;

    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsCyberGambleList = app.lookup("dsCyberGambleList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE4"),
        "dsCyberGambleList" : dsCyberGambleList
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/cyberGamblePopup", "사이버 도박 진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                if (dsCyberGambleList.getRowCount() == 0) {
                    dsCyberGambleList.addRow();
                    dsCyberGambleList.setValue(0, "DGNSS_EXMN_SE_CD", "5");
                    dsCyberGambleList.setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
                }

                var columnNames = dsCyberGambleList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsCyberGambleList.setValue(0, columnNames[i+2], rspnsValue);
                }

                dsCyberGambleList.setValue(0, "DGNSS_EXMN_SE_CD", "6");
                dsCyberGambleList.setValue(0, "DGNSS_SCORETOT", voReturnVal.srvyTotal);
                dsCyberGambleList.setValue(0, "DGNSS_SCOREAR", voReturnVal.srvyResult);

                app.lookup("rdbGambleAddc2").value = voReturnVal.srvyResult; //사이버 도박 진단 결과
                util.Control.redraw(app, "grp1");
            }
        }

    }, initValue);

}

/*
 * "결과첨부" 버튼(btnCnterAtfino2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCnterAtfino2Click(e){
    var btnCnterAtfino2 = e.control;

    var rdbAddTestCnter2 = app.lookup("rdbAddTestCnter2");

    if (rdbAddTestCnter2.value == "N") {
        util.Msg.alert(app, "센터직접추가검사가 실시 일때 결과첨부가 가능 합니다.");
        return false;
    }

    var dsList3 = app.lookup("dsList3");

    var initValue = {
        "ATFINO": dsList3.getValue(0, "CNTER_ATFINO")
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/addTestResultPopup", "결과첨부-진단연계", 700, 200, function(e) {
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        if (returnValue != null) {

            dsList3.setValue(0, "CNTER_ATFINO", returnValue["atfino"]);

        }
    }, initValue);

}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgMediaYnSelectionChange(e){
    var cbgMediaYn = e.control;

    if (cbgMediaYn.value != "Y") {
        util.Tab.setVisibleTabItem(app, "tabContents", 3, false);
        app.lookup("dsList3").clearData();
        app.lookup("dsDgnssScoreList").clearData();
        app.lookup("dsInfantChilList").clearData();
        app.lookup("dsCyberGambleList").clearData();

    } else {

        util.Tab.setVisibleTabItem(app, "tabContents", 3, true);
        util.Control.setVisible(app, false, ["grpCont5"]);  //진단조사
        util.Control.setVisible(app, true, ["grpCont10"]);  //직접입력

        util.Control.setEnable(app, true, ["btnIntnetSlf", "btnIntnetObsrvr", "btnSmrtpSlf", "btnSmrtpObsrvr",  "btnChildr", "btnGamble"]);//버튼제어


        var dsList3 = app.lookup("dsList3");
        if (dsList3.getRowCount() == 0) {
            dsList3.addRow();
            console.log(getTrprInfoNo());
            dsList3.setValue(0, "TRPR_INFO_NO", getTrprInfoNo());
            dsList3.setValue(0, "LINK_TYPE_SE_CD", "10");
            dsList3.setValue(0, "RELA_INST_NM", instNm);
            dsList3.setValue(0, "ADDTNG_TRL_INSP_ENFORC_YN", "N"); //추가심리검사실시여부
            dsList3.setValue(0, "ADDTNG_INSP_PTCPTN_YN", "N"); //추가검사참여여부
            dsList3.setValue(0, "CNTER_ADDTNG_INSP_YN", "N"); //센터추가검사여부

            dsList3.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        }

        var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
        if (dsDgnssScoreList.getRowCount() == 0) {
            dsDgnssScoreList.addRow();
            dsDgnssScoreList.addRow();
            dsDgnssScoreList.addRow();
            dsDgnssScoreList.addRow();
            dsDgnssScoreList.setValue(0, "DGNSS_EXMN_SE_CD", "1");
            dsDgnssScoreList.setValue(1, "DGNSS_EXMN_SE_CD", "2");
            dsDgnssScoreList.setValue(2, "DGNSS_EXMN_SE_CD", "3");
            dsDgnssScoreList.setValue(3, "DGNSS_EXMN_SE_CD", "4");
            dsDgnssScoreList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        }

        var dsInfantChilList = app.lookup("dsInfantChilList");
        if (dsInfantChilList.getRowCount() == 0) {
            dsInfantChilList.addRow();
            dsInfantChilList.setValue(0, "DGNSS_EXMN_SE_CD", "5");
            dsInfantChilList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        }

        var dsCyberGambleList = app.lookup("dsCyberGambleList");
        if (dsCyberGambleList.getRowCount() == 0) {
            dsCyberGambleList.addRow();
            dsCyberGambleList.setValue(0, "DGNSS_EXMN_SE_CD", "6");
            dsCyberGambleList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
        }
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbIntnetAddc2SelectionChange(e){
    var rdbIntnetAddc2 = e.control;

    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    if (rdbIntnetAddc2.value != dsDgnssScoreList.getValue(0, "DGNSS_SCOREAR") ) { //미파악 직접입력

        var columnNames = dsDgnssScoreList.getColumnNames();

        for (var i = 0; i < 21; i++) {
            dsDgnssScoreList.setValue(0, columnNames[i+2], "");

        }

        dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", rdbIntnetAddc2.value);

        var dsList3 = app.lookup("dsList3");
        if (ValueUtil.isNull(dsList3.getValue(0, "SCHL_SE_CD"))) {
            dsList3.setValue(0, "SCHL_SE_CD", gSchlSeCd);
        }

    }


}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbSmrtpAddc2SelectionChange(e){
    var rdbSmrtpAddc2 = e.control;

    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    if (rdbSmrtpAddc2.value != dsDgnssScoreList.getValue(1, "DGNSS_SCOREAR") ) { //

        var columnNames = dsDgnssScoreList.getColumnNames();

        for (var i = 0; i < 21; i++) {
            dsDgnssScoreList.setValue(1, columnNames[i+2], "");
        }

        dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", rdbSmrtpAddc2.value);
    }

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbChildrAddc2SelectionChange(e){
    var rdbChildrAddc2 = e.control;

    var dsInfantChilList = app.lookup("dsInfantChilList");

    if (dsInfantChilList.getRowCount() == 0) {
        dsInfantChilList.addRow();
        dsInfantChilList.setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
        dsInfantChilList.setValue(0, "DGNSS_EXMN_SE_CD", "5");
        dsInfantChilList.setValue(0, "DGNSS_SCOREAR", rdbChildrAddc2.value);
    } else {
        if (rdbChildrAddc2.value != dsInfantChilList.getValue(0, "DGNSS_SCOREAR") ) { //

            var columnNames = dsInfantChilList.getColumnNames();

            for (var i = 0; i < 11; i++) {
                dsInfantChilList.setValue(0, columnNames[i+2], "");
            }

            dsInfantChilList.setValue(0, "DGNSS_SCOREAR", rdbChildrAddc2.value);
        }
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbGambleAddc2SelectionChange(e){
    var rdbGambleAddc2 = e.control;

    var dsCyberGambleList = app.lookup("dsCyberGambleList");

    if (dsCyberGambleList.getRowCount() == 0) {
        dsCyberGambleList.addRow();
        dsCyberGambleList.setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
        dsCyberGambleList.setValue(0, "DGNSS_EXMN_SE_CD", "6");
        dsCyberGambleList.setValue(0, "DGNSS_SCOREAR", rdbGambleAddc2.value);
    } else {
        if (rdbGambleAddc2.value != dsCyberGambleList.getValue(0, "DGNSS_SCOREAR") ) { //

            var columnNames = dsCyberGambleList.getColumnNames();

            for (var i = 0; i < 12; i++) {
                dsCyberGambleList.setValue(0, columnNames[i+2], "");
            }

            dsCyberGambleList.setValue(0, "DGNSS_SCOREAR", rdbGambleAddc2.value);
        }
    }
}

/*
 * "Part1(설문) 문자발송" 버튼(btnCrisisScrenn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCrisisScrenn3Click(e){
	var btnCrisisScrenn3 = e.control;

	var dsSrvyRisk = app.lookup("dsSrvyRisk");  //위기스크리닝 위험요인 - 설문결과
    var dsSrvyCrisis = app.lookup("dsSrvyCrisis"); //위기스크리닝 위기요인 - 설문결과
    var cmbCrisisScrenn = app.lookup("cmbCrisisScrenn"); //위기스크리닝 타입
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbTmptMngNo1 = ""; //설문템프관리번호 - 위험요인
    var qustnbTmptMngNo2 = ""; //설문템프관리번호 - 위기요인
    var qustnbMngNo1 = ""; //설문지관리번호 - 위험요인
    var qustnbMngNo2 = ""; //설문지관리번호 - 위기요인

    var rdbEnforcYn2 = app.lookup("rdbEnforcYn2");

//    if (rdbEnforcYn2.value != "Y") {
//        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
//        rdbEnforcYn2.focus();
//        return false;
//    }

    if (cmbCrisisScrenn.value == "1") {
        qustnbTmptMngNo1 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1");
        qustnbTmptMngNo2 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2");
    } else {
        qustnbTmptMngNo1 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE3");
        qustnbTmptMngNo2 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE4");
    }

    if (dsSrvyRisk.getRowCount() > 0 ) {
        qustnbMngNo1 = dsSrvyRisk.getValue(0, "QUSTNB_MNG_NO");
    }

    if (dsSrvyCrisis.getRowCount() > 0 ) {
        qustnbMngNo2 = dsSrvyCrisis.getValue(0, "QUSTNB_MNG_NO");
    }

	var dmSendSrvyMsgInfo = app.lookup("dmSendSrvyMsgInfo");

	dmSendSrvyMsgInfo.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo1);
	dmSendSrvyMsgInfo.setValue("QUSTNB_MNG_NO", qustnbMngNo1);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_NO", caseMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_ODRNO", caseMngOdrno);
	dmSendSrvyMsgInfo.setValue("ADD_PARAM1", cmbCrisisScrenn.value); // CRISIS_SCRENN_SE_CD
	dmSendSrvyMsgInfo.setValue("ADD_PARAM2", "01"); // TYPE1,2 여부 01 : TYPE1 02 : TYPE2

//	alert(qustnbTmptMngNo1 + " : " + qustnbMngNo1);
//	alert(caseMngNo + " : " + caseMngOdrno);
//	alert(cmbCrisisScrenn.value);
	util.Msg.confirm(app, "설문을 발송하시겠습니까?", null, function() {
        doSendMsg();
    }, null, "설문발송 확인");
}

function doSendMsg() {
	//조회 서브미션 호출
    util.Submit.send(app, "subSendSrvyMsg", function(pbSuccess) {
        if (pbSuccess) {
        	var dmSendSrvyMsgInfo = app.lookup("dmSendSrvyMsgInfo");
        	if ("N" != dmSendSrvyMsgInfo.getValue("SEND_YN")) {
	        	util.Msg.alert(app, "설문지가 발송되었습니다.");
        	} else {
	        	util.Msg.alert(app, "대상자 휴대전화번호 정보가 등록되어있지 않습니다.");
        	}


        }
    });
}

/*
 * "Part2(설문) 문자발송" 버튼(btnCrisisScrenn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCrisisScrenn4Click(e){
	var btnCrisisScrenn4 = e.control;

	var dsSrvyRisk = app.lookup("dsSrvyRisk");  //위기스크리닝 위험요인 - 설문결과
    var dsSrvyCrisis = app.lookup("dsSrvyCrisis"); //위기스크리닝 위기요인 - 설문결과
    var cmbCrisisScrenn = app.lookup("cmbCrisisScrenn"); //위기스크리닝 타입
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbTmptMngNo1 = ""; //설문템프관리번호 - 위험요인
    var qustnbTmptMngNo2 = ""; //설문템프관리번호 - 위기요인
    var qustnbMngNo1 = ""; //설문지관리번호 - 위험요인
    var qustnbMngNo2 = ""; //설문지관리번호 - 위기요인

    var rdbEnforcYn2 = app.lookup("rdbEnforcYn2");

//    if (rdbEnforcYn2.value != "Y") {
//        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
//        rdbEnforcYn2.focus();
//        return false;
//    }

    if (cmbCrisisScrenn.value == "1") {
        qustnbTmptMngNo1 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1");
        qustnbTmptMngNo2 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2");
    } else {
        qustnbTmptMngNo1 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE3");
        qustnbTmptMngNo2 = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE4");
    }

    if (dsSrvyRisk.getRowCount() > 0 ) {
        qustnbMngNo1 = dsSrvyRisk.getValue(0, "QUSTNB_MNG_NO");
    }

    if (dsSrvyCrisis.getRowCount() > 0 ) {
        qustnbMngNo2 = dsSrvyCrisis.getValue(0, "QUSTNB_MNG_NO");
    }

	var dmSendSrvyMsgInfo = app.lookup("dmSendSrvyMsgInfo");

	dmSendSrvyMsgInfo.setValue("QUSTNB_TMPT_MNG_NO", qustnbTmptMngNo2);
	dmSendSrvyMsgInfo.setValue("QUSTNB_MNG_NO", qustnbMngNo2);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_NO", caseMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_ODRNO", caseMngOdrno);
	dmSendSrvyMsgInfo.setValue("ADD_PARAM1", cmbCrisisScrenn.value); // CRISIS_SCRENN_SE_CD
	dmSendSrvyMsgInfo.setValue("ADD_PARAM2", "02"); // TYPE1,2 여부 01 : TYPE1 02 : TYPE2

//	alert(qustnbTmptMngNo1 + " : " + qustnbMngNo1);
//	alert(caseMngNo + " : " + caseMngOdrno);
//	alert(cmbCrisisScrenn.value);
	util.Msg.confirm(app, "설문을 발송하시겠습니까?", null, function() {
        doSendMsg();
    }, null, "설문발송 확인");
}

/*
 * "안전망효과성평가 문자발송" 버튼(btnSrvcEvl2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSrvcEvl2Click(e){
	var btnSrvcEvl2 = e.control;

	var dsSrvySrvc = app.lookup("dsSrvySrvc");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvySrvc.getRowCount() > 0 ) {
        qustnbMngNo = dsSrvySrvc.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvySrvc,
        "QUSTNB_TMPT_NM": "서비스평가-사전검사",
        "QUSTNB_NM": "서비스평가",
    };

	var dmSendSrvyMsgInfo = app.lookup("dmSendSrvyMsgInfo");

	dmSendSrvyMsgInfo.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"));
	dmSendSrvyMsgInfo.setValue("QUSTNB_MNG_NO", qustnbMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_NO", caseMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_ODRNO", caseMngOdrno);
	dmSendSrvyMsgInfo.setValue("ADD_PARAM1", "03"); // QUSTNB_SHAPE_SE_CD
	dmSendSrvyMsgInfo.setValue("ADD_PARAM2", "01"); // 사전 사후 여부 01 사전 02 사후

//	alert(qustnbTmptMngNo1 + " : " + qustnbMngNo1);
//	alert(caseMngNo + " : " + caseMngOdrno);
//	alert(cmbCrisisScrenn.value);
	util.Msg.confirm(app, "설문을 발송하시겠습니까?", null, function() {
        doSendMsg();
    }, null, "설문발송 확인");
}

/*
 * "(초등)인터넷과의존 문자발송" 버튼(btnIntnetSlf2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIntnetSlf2Click(e){
	var btnIntnetSlf2 = e.control;

	var dsList3 = app.lookup("dsList3"); //인터넷대상자
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"),
        "SCHL_SE_CD" : ValueUtil.isNull(dsList3.getValue(0, "SCHL_SE_CD")) ? gSchlSeCd :dsList3.getValue(0, "SCHL_SE_CD"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 0
    };

	var schlSeCd = ValueUtil.isNull(dsList3.getValue(0, "SCHL_SE_CD")) ? gSchlSeCd :dsList3.getValue(0, "SCHL_SE_CD");

	var dmSendSrvyMsgInfo = app.lookup("dmSendSrvyMsgInfo");

	dmSendSrvyMsgInfo.setValue("QUSTNB_TMPT_MNG_NO", "");
	dmSendSrvyMsgInfo.setValue("QUSTNB_MNG_NO", dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"));
	dmSendSrvyMsgInfo.setValue("CASE_MNG_NO", caseMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_ODRNO", caseMngOdrno);
	// JAVA에선 4 = 1, 5 = 2로 구분
	dmSendSrvyMsgInfo.setValue("ADD_PARAM1", "4"); // 초등 : 1 ,중·고등 : 2
	dmSendSrvyMsgInfo.setValue("ADD_PARAM2", "0"); // dgnssExmn

	util.Msg.confirm(app, "설문을 발송하시겠습니까?", null, function() {
        doSendMsg();
    }, null, "설문발송 확인");

}

function setVisibleClinicControl(poType) {
	if ("0" == poType) {
		util.Tab.setVisibleTabItem(app, "tabContents", 4, false);
	} else {
		var dsCnctrClinic = app.lookup("dsCnctrClinic");
		var dmCnctrClinicInfo = app.lookup("dmCnctrClinicInfo");

		// 사전 사후 여부 01 사전, 02 사후 03 추후
		dmCnctrClinicInfo.setValue("CASE_MNG_NO", caseMngNo);
		dmCnctrClinicInfo.setValue("CASE_MNG_ODRNO",caseMngOdrno);
		dmCnctrClinicInfo.setValue("BEFFAT_AFTFCT_SE_CD", "01");
		dmCnctrClinicInfo.setValue("CLINIC_INSP_SE_CD", poType);


		// alert(app.lookup("dmListParam").getValue("CASE_MNG_NO"));
		clinicYn = true;
		util.Tab.setVisibleTabItem(app, "tabContents", 4, true);

		if ("1" == poType) {
			//TM2023083000001
			util.Control.setVisible(app, true, ["grpSucCont"]);  // 자살
			util.Control.setVisible(app, false, ["grpInjCont"]); // 비자살적 자해
		} else if ("2" == poType) {
			//TM2023083000002
			util.Control.setVisible(app, false, ["grpSucCont"]); // 자살
			util.Control.setVisible(app, true, ["grpInjCont"]);  // 비자살적 자해
		} else if ("3" == poType) {
			// 둘다.
			util.Control.setVisible(app, true, ["grpSucCont"]);  // 자살
			util.Control.setVisible(app, true, ["grpInjCont"]);  // 비자살적 자해
		}


		// 여기서 부터 다시 하면 됨.
		util.Submit.send(app, "subCnctrClinic", function(pbSuccess) {
	        if (pbSuccess) {
	        	var dsCnctrClinicSrvy = app.lookup("dsCnctrClinicSrvy");

				if (dsCnctrClinic.getRowCount() == 0) {
					dsCnctrClinic.addRow();
					dsCnctrClinic.setValue(0, "CASE_MNG_NO", caseMngNo);
					dsCnctrClinic.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);
					dsCnctrClinic.setValue(0, "BEFFAT_AFTFCT_SE_CD", "01");
				}
				var dsCnctrSucClinic = app.lookup("dsCnctrSucClinic");
				var dsCnctrInjClinic = app.lookup("dsCnctrInjClinic");
				var sucCnt = ValueUtil.fixNumber(0);
				var injCnt1 = ValueUtil.fixNumber(0);
				var injCnt2 = ValueUtil.fixNumber(0);
				for (var i=0;i<dsCnctrSucClinic.getRowCount();i++) {
					var rspnsValue = dsCnctrSucClinic.getValue(i, "QESITM_SINGL_RSPNS_VALUE");

					sucCnt += ValueUtil.fixNumber(rspnsValue);
				}
				var ipb25 = app.lookup("ipb25");
				ipb25.value = sucCnt;

				for (var i=0;i<dsCnctrInjClinic.getRowCount();i++) {
					var rspnsValue = dsCnctrInjClinic.getValue(i, "QESITM_SINGL_RSPNS_VALUE");

					if (i <= 11) {
						injCnt1 += ValueUtil.fixNumber(rspnsValue);
                    }
                    if (11 < i ) {
						injCnt2 += ValueUtil.fixNumber(rspnsValue);
                    }
					// sucCnt += ValueUtil.fixNumber(rspnsValue);
				}


				var ipb24 = app.lookup("ipb24");
				var ipb26 = app.lookup("ipb26");

				ipb24.value = injCnt1;
				ipb26.value = injCnt2;

                util.Control.redraw(app, "grpInjCont");

	        }
	    });
	}

	util.Control.redraw(app, "grp6");

}

/*
 * 집중클리닉 - 자살
 * "결과입력" 버튼(btnSrvcEvl3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSrvcEvl3Click(e){
	var btnSrvcEvl3 = e.control;

	var rdbEnforcYn3 = app.lookup("rdbEnforcYn3");

    if (rdbEnforcYn3.value != "Y") {
        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
        rdbEnforcYn3.focus();
        return false;
    }

	var dsCnctrSucClinic = app.lookup("dsCnctrSucClinic");
	var dsCnctrClinicSrvy = app.lookup("dsCnctrClinicSrvy");
	// var dsSrvyYngbgs = app.lookup("dsSrvyYngbgs");
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsCnctrClinicSrvy.getRowCount() > 0 ) {
    	for (var i=0; i<dsCnctrClinicSrvy.getRowCount();i++ ) {
    		// 사전검사 이면서 자살인경우.
    		if ("01" == dsCnctrClinicSrvy.getValue(i, "BEFFAT_AFTFCT_SE_CD") && "01" == dsCnctrClinicSrvy.getValue(i, "CLINIC_INSP_SE_CD")) { // 사전 여부
		        qustnbMngNo = dsCnctrClinicSrvy.getValue(0, "QUSTNB_MNG_NO");
    		}
    	}
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsCnctrClinicSrvy.getValue(0, "QUSTNB_TMPT_MNG_NO"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsCnctrSucClinic,
        "QUSTNB_TMPT_NM": "집중클리닉 - 자살",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvyCnctrClinicPopup", "집중 심리클리닉", 960, 740, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                var scoreSum0 = ValueUtil.fixNumber(0); //0.긴급지원
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");

					scoreSum0 += ValueUtil.fixNumber(rspnsValue);

                }

				var ipb25 = app.lookup("ipb25");
				ipb25.value = scoreSum0;

                util.Control.redraw(app, "grpSucCont");

                //위험요인 설문
                app.lookup("dsCnctrSucClinic").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsCnctrSucRelmClinic").build(voReturnVal.ds2.getRowDataRanged());

                //alert(app.lookup("dsCnctrSucClinic").getValue(0, "QUSTNB_MNG_NO"));

            }

        }

    }, initValue);
}

/*
 * 집중클리닉 - 자해
 * "결과입력" 버튼(btnSrvcEvl5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSrvcEvl5Click(e){
	var btnSrvcEvl5 = e.control;
	var dsCnctrInjClinic = app.lookup("dsCnctrInjClinic");
	var dsCnctrClinicSrvy = app.lookup("dsCnctrClinicSrvy");
    var qustnbMngNo = "";                        //설문지관리번호

	var rdbEnforcYn4 = app.lookup("rdbEnforcYn4");

    if (rdbEnforcYn4.value != "Y") {
        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
        rdbEnforcYn4.focus();
        return false;
    }

    if (dsCnctrClinicSrvy.getRowCount() > 0 ) {
    	for (var i=0; i<dsCnctrClinicSrvy.getRowCount();i++ ) {
    		// 사전검사 이면서 자해 인경우.
    		if ("01" == dsCnctrClinicSrvy.getValue(i, "BEFFAT_AFTFCT_SE_CD") && "02" == dsCnctrClinicSrvy.getValue(i, "CLINIC_INSP_SE_CD")) { // 사전 여부
		        qustnbMngNo = dsCnctrClinicSrvy.getValue(i, "QUSTNB_MNG_NO");
    		}
    	}
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsCnctrClinicSrvy.getValue(1, "QUSTNB_TMPT_MNG_NO"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsCnctrInjClinic,
        "QUSTNB_TMPT_NM": "집중클리닉 - 자해",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvyCnctrClinicPopup", "집중 심리클리닉", 960, 740, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                var scoreSum0 = ValueUtil.fixNumber(0); //0.긴급지원
                var scoreSum1 = ValueUtil.fixNumber(0); //0.긴급지원
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    if (i <= 11) {
						scoreSum0 += ValueUtil.fixNumber(rspnsValue);
                    }
                    if (11 < i ) {
						scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                    }

                }

				var ipb24 = app.lookup("ipb24");
				var ipb26 = app.lookup("ipb26");

				ipb24.value = scoreSum0;
				ipb26.value = scoreSum1;

                util.Control.redraw(app, "grpInjCont");

                //위험요인 설문
                app.lookup("dsCnctrInjClinic").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsCnctrInjRelmClinic").build(voReturnVal.ds2.getRowDataRanged());
            }

        }

    }, initValue);
}
