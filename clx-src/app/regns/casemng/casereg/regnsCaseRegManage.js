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
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID

var doListYn = true;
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

            if (psStatus) { //초기
                getCrisisScreenn();
            } else {
                doList();
            }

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
            getCrisisScreenn();
            getSrvyResult();

            if ("tssong" != userId && "mogefsystem" != userId) {
            	util.Control.setVisible(app, false, ["btnYngbgs2", "btnSrvcEvl2"]);
            }
            util.Control.redraw(app, "grpData");
        }
    });

}

/**
 * 위기스크리닝척도 화면 구성
 */
function getCrisisScreenn() {

    var dsList = app.lookup("dsList"); //위기스크리닝척도
    if (dsList.getRowCount() == 0) {
        var dsCrisisScrennRelm = app.lookup("dsCrisisScrennRelm"); //위기스크리닝영역구분코드

        for (var idx = 0; idx < dsCrisisScrennRelm.getRowCount(); idx++) {
            app.lookup("dsList").addRowData({
                "CRISIS_SCRENN_RELM_SE_CD": dsCrisisScrennRelm.getValue(idx, "CMMNS_CD_VALUE"),
            });
        }
    }

    var dsEfectnList = app.lookup("dsEfectnList"); //청소년안전망효과성척도
    if (dsEfectnList.getRowCount() == 0) {
        var dsEfectnRelm = app.lookup("dsEfectnRelm"); //효과성영역구분코드

        for (var idx = 0; idx < dsEfectnRelm.getRowCount(); idx++) {
            app.lookup("dsEfectnList").addRowData({
                "EFECTN_RELM_SE_CD": dsEfectnRelm.getValue(idx, "CMMNS_CD_VALUE"),
            });
        }
    }

}


/*
 * 설문결과 - 위기요인, 위험요인, 서비스평가
 */
function getSrvyResult(){

    var dmSearch = app.lookup("dmSearch");
    var dsQustnbKnd = app.lookup("dsQustnbKnd");
    var dsSrvyParam = app.lookup("dsSrvyParam");

    dmSearch.setValue("CASE_MNG_NO", caseMngNo);
    dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);
    dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
    dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"));
    dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"));

    util.Submit.send(app, "subList3", function(pbSuccess) {
        util.Control.redraw(app, "grpData");
    });

}


/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String msCrudType : READ, UPDATE, CREATE
 */
function setDtlStts(msCrudType){

    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnYngbgs", "btnYngbgs2", "btnSrvcEvl2", "btnPic", "btnSrvcEvl"]);//버튼제어
    } else if(msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnYngbgs", "btnYngbgs2", "btnSrvcEvl2", "btnPic", "btnSrvcEvl"]);//버튼제어
    }

}
exports.setDtlStts = setDtlStts;


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    app.lookup("dsList").clearData();
    app.lookup("dsEfectnList").clearData();

    doOnLoad(true);  //등록/수정시 다르게 사용을 위해 fuction

}


function callList(poData1, poData2){

    app.lookup("dsList").clearData();
    app.lookup("dsEfectnList").clearData();

    caseMngNo = poData1;
    caseMngOdrno = poData2;
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);

    doOnLoad(false);

    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");

    setDtlStts(msCrudType);

}
exports.callList = callList;

function chkVal(){

    var dsList = app.lookup("dsList");
    if(ValueUtil.isNull(dsList.getValue(9, "CRISIS_SCRENN_RESULT_SE_CD"))){
        util.Msg.alert(app, "연계 체크리스트 결과입력은 필수입니다.");
        return false;
    }

    var dsSrvyYngbgs = app.lookup("dsSrvyYngbgs");
    if(ValueUtil.isNull(dsSrvyYngbgs.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
        util.Msg.alert(app, "연계 체크리스트 등록은  필수입니다.");
        return false;
    }

    return true;
}
exports.chkVal = chkVal;

/*
 * "청소년용" 버튼(btnYngbgs)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnYngbgsClick(e){
    var btnYngbgs = e.control;

    var dsSrvyYngbgs = app.lookup("dsSrvyYngbgs");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyYngbgs.getRowCount() > 0 ) {
        qustnbMngNo = dsSrvyYngbgs.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyYngbgs,
        "QUSTNB_TMPT_NM": "연계 체크리스트(청소년용)",
    };

    util.Dialog.open(app, "app/regns/casemng/casereg/linkChklstYngbgsPopup", "연계 체크리스트(청소년용)", 960, 740, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                var scoreSum0 = ValueUtil.fixNumber(0); //0.긴급지원
                var scoreSum1 = ValueUtil.fixNumber(0); //1.문제유형
                var scoreSum11 = ValueUtil.fixNumber(0); //11.문제유형-가정
                var scoreSum12 = ValueUtil.fixNumber(0); //12.문제유형-비행
                var scoreSum13 = ValueUtil.fixNumber(0); //13.문제유형-성
                var scoreSum14 = ValueUtil.fixNumber(0); //14.문제유형-정신건강
                var scoreSum15 = ValueUtil.fixNumber(0); //15.문제유형-학교
                var scoreSum16 = ValueUtil.fixNumber(0); //16.문제유형-사이버
                var scoreSum2 = ValueUtil.fixNumber(0); //2.정신건강- 자살, 자해제외
                var scoreSum3 = ValueUtil.fixNumber(0); //3.문제유형-정신건강(자살,자해 )
                var scoreSum4 = ValueUtil.fixNumber(0); //4.위험요인

                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    if (i == 1 || i == 11 ) continue;

                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");

                    if (rspnsValue != "1") rspnsValue = "0";

                    if (i < 5) { //긴급지원 (0 ~ 4) 1번제외
                        scoreSum0 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 5 && i < 10) { //문제유형, 가정 1
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum11 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 10 && i < 16) { //문제유형, 비행  2
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum12 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 16 && i < 21) { //문제유형, 성3
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum13 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 21 && i < 31) { //정신건강- 자살, 자해제외
                        scoreSum2 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum14 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 31 && i < 33) { //문제유형-정신건강(자살,자해 )
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum3 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum14 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 33 && i < 39) { //문제유형, 학교  5
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum15 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 39 && i < 43) { //문제유형, 사이버  6
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum16 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 43 && i < 50) { //위기요인
                        scoreSum3 += ValueUtil.fixNumber(rspnsValue);
                    }

                }

                var crisisScrennResult = "";
                if (scoreSum0 >= 1) {              //긴급지원 -> 1점이상 진급지원
                    crisisScrennResult = "1";
                } else if (scoreSum1 >= 1) {       //문제유형 -> 1점이상 고위험군
                    crisisScrennResult = "2";
                } else if (scoreSum2 >= 3) {       //정신건강 3점이상 고위험군
                    crisisScrennResult = "2";
                } else if (scoreSum3 >= 1) {      //자살자해 1점이상 -> 고위험군
                    crisisScrennResult = "2";
                } else {
                    crisisScrennResult = "3";
                }

                var dsList = app.lookup("dsList");

                dsList.setValue(0, "CRISIS_SCRENN_EVL_SCORE", scoreSum0);  //진급지원
                dsList.setValue(1, "CRISIS_SCRENN_EVL_SCORE", scoreSum11); //가정
                dsList.setValue(2, "CRISIS_SCRENN_EVL_SCORE", scoreSum12); //비행
                dsList.setValue(3, "CRISIS_SCRENN_EVL_SCORE", scoreSum13); //성
                dsList.setValue(4, "CRISIS_SCRENN_EVL_SCORE", scoreSum14); //정신건강
                dsList.setValue(5, "CRISIS_SCRENN_EVL_SCORE", scoreSum15); //학교
                dsList.setValue(6, "CRISIS_SCRENN_EVL_SCORE", scoreSum16); //사이버
                dsList.setValue(7, "CRISIS_SCRENN_EVL_SCORE", scoreSum4);  //위험요인
                dsList.setValue(8, "CRISIS_SCRENN_EVL_SCORE", "");
                dsList.setValue(9, "CRISIS_SCRENN_RESULT_SE_CD", crisisScrennResult);

                util.Control.redraw(app, "grpData");

                //위험요인 설문
                app.lookup("dsSrvyYngbgs").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmYngbgs").build(voReturnVal.ds2.getRowDataRanged());
            }

        }

    }, initValue);

}

/*
 * "담당자용" 버튼(btnPic)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnPicClick(e){
    var btnPic = e.control;

    var dsSrvyPic = app.lookup("dsSrvyPic");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyPic.getRowCount() > 0 ) {
        qustnbMngNo = dsSrvyPic.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyPic,
        "QUSTNB_TMPT_NM": "연계 체크리스트(담당자용)",
    };

    util.Dialog.open(app, "app/regns/casemng/casereg/linkChklstPicPopup", "연계 체크리스트(담당자용)", 960, 740, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                var scoreSum0 = ValueUtil.fixNumber(0); //0.긴급지원
                var scoreSum1 = ValueUtil.fixNumber(0); //1.담당자
                var scoreSum2 = ValueUtil.fixNumber(0); //2.위험요인

                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");

                    if (i == 1 || i == 11) continue;

                    if (rspnsValue != "1") rspnsValue = "0";

                    if (i < 5) { //긴급지원
                        scoreSum0 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 5 && i < 11) { //담당자
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 12 && i < 26) { //위험요인
                        scoreSum2 += ValueUtil.fixNumber(rspnsValue);
                    }

                }

                var dsList = app.lookup("dsList");

                dsList.setValue(10, "CRISIS_SCRENN_EVL_SCORE", scoreSum0);
                dsList.setValue(11, "CRISIS_SCRENN_EVL_SCORE", scoreSum1);
                dsList.setValue(12, "CRISIS_SCRENN_EVL_SCORE", scoreSum2);

                util.Control.redraw(app, "grpData");
                //위험요인 설문
                app.lookup("dsSrvyPic").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmPic").build(voReturnVal.ds2.getRowDataRanged());
            }


        }

    }, initValue);

}

/*
 * "결과입력" 버튼(btnSrvcEvl)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSrvcEvlClick(e){
    var btnSrvcEvl = e.control;

    var dsSrvyEfectn = app.lookup("dsSrvyEfectn");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyEfectn.getRowCount() > 0 ) {
        qustnbMngNo = dsSrvyEfectn.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyEfectn,
        "QUSTNB_TMPT_NM": "청소년안전망효과성평가",
    };

    util.Dialog.open(app, "app/regns/casemng/casereg/EfectnEvlPopup", "청소년안전망효과성평가", 960, 740, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                var scoreSum01 = ValueUtil.fixNumber(0); //01.자존감
                var scoreSum02 = ValueUtil.fixNumber(0); //02.타인이해
                var scoreSum03 = ValueUtil.fixNumber(0); //03.우울
                var scoreSum04 = ValueUtil.fixNumber(0); //04.불안
                var scoreSum05 = ValueUtil.fixNumber(0); //05.충동성/공격성
                var scoreSum06 = ValueUtil.fixNumber(0); //06.또래관계
                var scoreSum07 = ValueUtil.fixNumber(0); //07.부모/보호자 관계
                var scoreSum08 = ValueUtil.fixNumber(0); //08.교사관계
                var scoreSum09 = ValueUtil.fixNumber(0); //09.사회부적용
                var scoreSum10 = ValueUtil.fixNumber(0); //10.경제적문제
                var scoreSum11 = ValueUtil.fixNumber(0); //11.주관적어려움
                var scoreSum12 = ValueUtil.fixNumber(0); //12.긍정적성격특성
                var scoreSum13 = ValueUtil.fixNumber(0); //13.개인내적심리위기
                var scoreSum14 = ValueUtil.fixNumber(0); //14.부정적대인관계
                var scoreSum15 = ValueUtil.fixNumber(0); //15.합계점수

                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    if (rspnsValue == "0") {
                        rspnsValue = "10";
                    }

                    if (i == 0 || i == 1 || i == 2) { //1.자존감(1~3)
                        scoreSum01 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum12 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 3 || i == 4 || i == 5) { //2.타인이해(4~6)
                        scoreSum02 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum12 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 6 || i == 7 || i == 8) { //3.우울(7~9)
                        scoreSum03 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum13 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 9 || i == 10 || i == 11) { //4.불안(10~12)
                        scoreSum04 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum13 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 12 || i == 13 || i == 14 || i == 15) { //5.충동성/공격성(13~16)
                        scoreSum05 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum13 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 16 || i == 17 || i == 18 || i == 19 || i == 20) { //6.또래관계(17~21)
                        scoreSum06 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum14 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 21 || i == 22 || i == 23) { //7.부모/보호자 관계(22~24)
                        scoreSum07 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum14 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 24 || i == 25 || i == 26) { //8.부모/보호자 관계(25~27)
                        scoreSum08 += ValueUtil.fixNumber(rspnsValue);
                        scoreSum14 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 27 || i == 28 || i == 29) { //9.사회부적응(28~30)
                        scoreSum09 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 30) { //10.경제적문제(31)
                        scoreSum10 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i == 31) { //11.주관적어려움(32)
                        scoreSum11 += ValueUtil.fixNumber(rspnsValue);
                    }

                    scoreSum15 += ValueUtil.fixNumber(rspnsValue);

                }

                var dsEfectnList = app.lookup("dsEfectnList");

                dsEfectnList.setValue(0, "EFECTN_EVL_SCORE", scoreSum01);  //01.자존감
                dsEfectnList.setValue(1, "EFECTN_EVL_SCORE", scoreSum02);  //02.타인이해
                dsEfectnList.setValue(2, "EFECTN_EVL_SCORE", scoreSum03);  //03.우울
                dsEfectnList.setValue(3, "EFECTN_EVL_SCORE", scoreSum04);  //04.불안
                dsEfectnList.setValue(4, "EFECTN_EVL_SCORE", scoreSum05);  //05.충동성/공격성
                dsEfectnList.setValue(5, "EFECTN_EVL_SCORE", scoreSum06);  //06.또래관계
                dsEfectnList.setValue(6, "EFECTN_EVL_SCORE", scoreSum07);  //07.부모/보호자 관계
                dsEfectnList.setValue(7, "EFECTN_EVL_SCORE", scoreSum08);  //08.교사관계
                dsEfectnList.setValue(8, "EFECTN_EVL_SCORE", scoreSum09);  //09.사회부적용
                dsEfectnList.setValue(9, "EFECTN_EVL_SCORE", scoreSum10);  //10.경제적문제
                dsEfectnList.setValue(10, "EFECTN_EVL_SCORE", scoreSum11);  //11.주관적어려움
                dsEfectnList.setValue(11, "EFECTN_EVL_SCORE", scoreSum12);  //12.긍정적성격특성
                dsEfectnList.setValue(12, "EFECTN_EVL_SCORE", scoreSum13);  //13.개인내적심리위기
                dsEfectnList.setValue(13, "EFECTN_EVL_SCORE", scoreSum14);  //14.부정적대인관계
                dsEfectnList.setValue(14, "EFECTN_EVL_SCORE", scoreSum15);  //15.합계점수

                util.Control.redraw(app, "grpData");

                //위험요인 설문
                app.lookup("dsSrvyEfectn").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmEfectn").build(voReturnVal.ds2.getRowDataRanged());
            }

        }

    }, initValue);

}

/*
 * "청소년용 문자발송" 버튼(btnYngbgs2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnYngbgs2Click(e){
	var btnYngbgs2 = e.control;

	var dmSendSrvyMsgInfo = app.lookup("dmSendSrvyMsgInfo");

	var dsSrvyYngbgs = app.lookup("dsSrvyYngbgs");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyYngbgs.getRowCount() > 0 ) {
        qustnbMngNo = dsSrvyYngbgs.getValue(0, "QUSTNB_MNG_NO");
    }
	dmSendSrvyMsgInfo.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
	dmSendSrvyMsgInfo.setValue("QUSTNB_MNG_NO", qustnbMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_NO", caseMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_ODRNO", caseMngOdrno);
	dmSendSrvyMsgInfo.setValue("ADD_PARAM1", "11");

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyYngbgs,
        "QUSTNB_TMPT_NM": "연계 체크리스트(청소년용)",
    };

//    alert(initValue.QUSTNB_TMPT_MNG_NO +" : "+initValue.QUSTNB_MNG_NO);
//    alert(initValue.CASE_MNG_NO +" : "+initValue.CASE_MNG_ODRNO);
//	alert(app.lookup("dmListParam").getValue("TRPR_INFO_NO"));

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
 * "대상자 문자발송" 버튼(btnSrvcEvl2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSrvcEvl2Click(e){
	var btnSrvcEvl2 = e.control;

    var dsSrvyEfectn = app.lookup("dsSrvyEfectn");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyEfectn.getRowCount() > 0 ) {
        qustnbMngNo = dsSrvyEfectn.getValue(0, "QUSTNB_MNG_NO");
    }

	var dmSendSrvyMsgInfo = app.lookup("dmSendSrvyMsgInfo");

	dmSendSrvyMsgInfo.setValue("QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"));
	dmSendSrvyMsgInfo.setValue("QUSTNB_MNG_NO", qustnbMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_NO", caseMngNo);
	dmSendSrvyMsgInfo.setValue("CASE_MNG_ODRNO", caseMngOdrno);
	dmSendSrvyMsgInfo.setValue("ADD_PARAM1", "01"); // CASE_PRGRS_STTS_SE_CD

	util.Msg.confirm(app, "설문을 발송하시겠습니까?", null, function() {
        doSendMsg();
    }, null, "설문발송 확인");
//    var initValue = {
//        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"),
//        "QUSTNB_MNG_NO" : qustnbMngNo,
//        "CASE_MNG_NO": caseMngNo,
//        "CASE_MNG_ODRNO": caseMngOdrno,
//        "dsSrvy" : dsSrvyEfectn,
//        "QUSTNB_TMPT_NM": "청소년안전망효과성평가",
//    };
}
