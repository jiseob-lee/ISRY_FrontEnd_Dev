/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 :
 * [일자, 수정자] 내용
 * - [2022. 06. 28.] Cha.Yoon.Hee 디자인 수정
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();
var caseMngNo = "";
var caseMngOdrno = "";

//오늘날짜 설정
var svFormat      = app.getAppProperty("format");
var svTodayDate   = moment().format(svFormat);
var svToday       = svTodayDate.substring(0,4)+svTodayDate.substring(5,7)+svTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)

var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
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
            var dsProbmStts = app.lookup("dsProbmStts");
            if(dsProbmStts.getRowCount() == 0){
                util.Tab.setVisibleTabItem(app, "tabContents", 3, false);
                util.Tab.setVisibleTabItem(app, "tabContents", 4, false);
                util.Tab.setVisibleTabItem(app, "tabContents", 5, false);
            } else {

                if (dsProbmStts.getValue(0, "PROBM_STTS1") == "1") {
                    util.Tab.setVisibleTabItem(app, "tabContents", 3, true);
                }

                if (dsProbmStts.getValue(0, "PROBM_STTS2") == "1") {
                    util.Tab.setVisibleTabItem(app, "tabContents", 4, true);
                }

                if (dsProbmStts.getValue(0, "PROBM_STTS3") == "1") {
                    util.Tab.setVisibleTabItem(app, "tabContents", 5, true);
                }
            }

            var dsList = app.lookup("dsList");
            if(dsList.getRowCount() == 0){
                util.Tab.setVisibleTabItem(app, "tabContents", 6, false);
            } else {
                util.Tab.setVisibleTabItem(app, "tabContents", 6, true);
                var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
                if (dsDgnssScoreList.getRowCount() > 0) {
                    if (ValueUtil.isNull(dsDgnssScoreList.getValue(0, "DGNSS_SCORETOT"))) {
                        dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", dsList.getValue(0, "AFTFCT_INTNET_DGNSS_SE_CD"));
                    }

                    if (ValueUtil.isNull(dsDgnssScoreList.getValue(1, "DGNSS_SCORETOT"))) {
                        dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", dsList.getValue(0, "AFTFCT_SMRTP_DGNSS_SE_CD"));
                    }
                }

                var dsInfantChilList = app.lookup("dsInfantChilList");
                if (dsInfantChilList.getRowCount() > 0) {
                    if (ValueUtil.isNull(dsInfantChilList.getValue(0, "DGNSS_SCORETOT"))) {
                        dsInfantChilList.setValue(0, "DGNSS_SCOREAR", dsList.getValue(0, "AFTFCT_CHILDR_DGNSS_SE_CD"));
                    }
                }

                var dsCyberGambleList = app.lookup("dsCyberGambleList");
                if (dsCyberGambleList.getRowCount() > 0) {
                    if (ValueUtil.isNull(dsCyberGambleList.getValue(0, "DGNSS_SCORETOT"))) {
                        dsCyberGambleList.setValue(0, "DGNSS_SCOREAR", dsList.getValue(0, "AFTFCT_GAMBLE_DGNSS_SE_CD"));
                    }
                }
            }

			var dsCnctrClinic = app.lookup("dsCnctrClinic");
			var dmCnctrClinicInfo = app.lookup("dmCnctrClinicInfo");
			if (dsCnctrClinic.getRowCount() > 0) {
				util.Tab.setVisibleTabItem(app, "tabContents", 7, true);
				var poType = dmCnctrClinicInfo.getValue("CLINIC_INSP_SE_CD");
				//alert(poType);
				if ("01" == poType) {
					//TM2023083000001
					util.Control.setVisible(app, true, ["grpSucCont"]);  // 자살
					util.Control.setVisible(app, false, ["grpInjCont"]); // 비자살적 자해
				} else if ("02" == poType) {
					//TM2023083000002
					util.Control.setVisible(app, false, ["grpSucCont"]); // 자살
					util.Control.setVisible(app, true, ["grpInjCont"]);  // 비자살적 자해
				} else if ("03" == poType) {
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
					dsCnctrClinic.setValue(0, "BEFFAT_AFTFCT_SE_CD", "02");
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
			} else {
				util.Tab.setVisibleTabItem(app, "tabContents", 7, false);
			}
            // 초기 빈 값 여부 체크
            var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");

            if (dsSrvyAddtngInfo.getRowCount() == 0) {
                dsSrvyAddtngInfo.addRow();
            }

            getSrvyResult();

        }
        util.Control.redraw(app, "grpData");

    });
}

/**
 * 설문결과 - 서비스평가, 서비스만족도, 고위기
 * @param
 */
function getSrvyResult(){

    var dmSearch = app.lookup("dmSearch");
    var dsQustnbKnd = app.lookup("dsQustnbKnd");
    var dsSrvyParam = app.lookup("dsSrvyParam");

    dmSearch.setValue("CASE_MNG_NO", caseMngNo);
    dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);
//    dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"));
//    dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"));
//    dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"));
//    dsSrvyParam.setValue(3, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE1"));
//    dsSrvyParam.setValue(4, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(4, "ADDTNG_MNG_VALUE1"));

    util.Submit.send(app, "subList3", function(pbSuccess) {
        if (pbSuccess) {
            var dsSrvySrvc = app.lookup("dsSrvySrvc"); // 청소년안전망효과성평가
            for (var i = 0; i < dsSrvySrvc.getRowCount(); i++) {
                var optRspns = app.lookup("optSrvcRspns" + (i+1).toString());
                optRspns.value = dsSrvySrvc.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
            }

            var dsSrvyDgstfn = app.lookup("dsSrvyDgstfn"); // 서비스 만족도 평가.
            for (var i = 0; i < dsSrvyDgstfn.getRowCount(); i++) {
                var optRspns = app.lookup("optDgstfnRspns" + (i+1).toString());
                optRspns.value = dsSrvyDgstfn.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
            }

            var dsSrvyHlisk = app.lookup("dsSrvyHlisk"); // 고위기청소년(자살)
            for (var i = 0; i < dsSrvyHlisk.getRowCount(); i++) {
                var optRspns = app.lookup("optHliskRspns" + (i+1).toString());
                if (i == 0 ) {
                    optRspns.value = dsSrvyHlisk.getValue(i, "QESITM_RSPNS_CN");
                } else {
                    optRspns.value = dsSrvyHlisk.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }
            }

            var dsSrvyHlisk2 = app.lookup("dsSrvyHlisk2"); // 고위기청소년(자해)
            for (var i = 0; i < dsSrvyHlisk2.getRowCount(); i++) {
                var optRspns = app.lookup("optHliskRspns" + (i+21).toString());
                if (i == 0 ) {
                    optRspns.value = dsSrvyHlisk2.getValue(i, "QESITM_RSPNS_CN");
                } else {
                    optRspns.value = dsSrvyHlisk2.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }
            }

            var dsSrvyHlisk3 = app.lookup("dsSrvyHlisk3"); // 고위기청소년(폭력)
            for (var i = 0; i < dsSrvyHlisk3.getRowCount(); i++) {
                var optRspns = app.lookup("optHliskRspns" + (i+31).toString());
                if (i == 0 ) {
                    optRspns.value = dsSrvyHlisk3.getValue(i, "QESITM_RSPNS_CN");
                } else {
                    optRspns.value = dsSrvyHlisk3.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }
            }
        }

        // 설문종결추가정보. 실시여부, 검사일자 정보 셋팅 20230509 Taesoo Song.
        var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");

        if (dsSrvySrvc.getRowCount() > 0) { // dsSrvySrvc 청소년안전망효과성평가 종결 평가.
            if (ValueUtil.isNull(dsSrvyAddtngInfo.getValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD1"))) {
                dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD1", svToday);
                app.lookup("rdbEnforcYn").value = "Y";

            } else {
                app.lookup("rdbEnforcYn").value = "Y";
            }
        } else {
            app.lookup("rdbEnforcYn").value = "N";
            util.Control.setReadOnly(app, true, "dti5");
        }

        if (dsSrvyDgstfn.getRowCount() > 0) { // dsSrvyDgstfn 서비스 만족도 평가.
            if (ValueUtil.isNull(dsSrvyAddtngInfo.getValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD2"))) {
                dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD2", svToday);
                app.lookup("rdbEnforcYn2").value = "Y";
            } else {
                app.lookup("rdbEnforcYn2").value = "Y";
            }
        } else {
            app.lookup("rdbEnforcYn2").value = "N";
            util.Control.setReadOnly(app, true, "dti2");
        }

        if (dsSrvyHlisk.getRowCount() > 0) { //dsSrvyHlisk 고위기청소년(자살)
            if (ValueUtil.isNull(dsSrvyAddtngInfo.getValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD3"))) {
                dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD3", svToday);
                app.lookup("rdbPtcptnYn1").value = "Y";
            } else {
                app.lookup("rdbPtcptnYn1").value = "Y";
            }
        } else {
            app.lookup("rdbPtcptnYn1").value = "N";
            util.Control.setReadOnly(app, true, "dti3");
        }

        if (dsSrvyHlisk2.getRowCount() > 0) { //dsSrvyHlisk 고위기청소년(자해)
            if (ValueUtil.isNull(dsSrvyAddtngInfo.getValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD4"))) {
                dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD4", svToday);
                app.lookup("rdbPtcptnYn2").value = "Y";
            } else {
                app.lookup("rdbPtcptnYn2").value = "Y";
            }
        } else {
            app.lookup("rdbPtcptnYn2").value = "N";
            util.Control.setReadOnly(app, true, "dti4");
        }

        if (dsSrvyHlisk3.getRowCount() > 0) { //dsSrvyHlisk 고위기청소년(폭력)
            if (ValueUtil.isNull(dsSrvyAddtngInfo.getValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD5"))) {
                dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD5", svToday);
                app.lookup("rdbPtcptnYn3").value = "Y";
            } else {
                app.lookup("rdbPtcptnYn3").value = "Y";
            }
        } else {
            app.lookup("rdbPtcptnYn3").value = "N";
            util.Control.setReadOnly(app, true, "dti6");
        }

        util.Control.redraw(app, "grpData");

    });
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/**
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");

    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
        }
    });
}


/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String msCrudType : READ, UPDATE, CREATE
 */
function setDtlStts(msCrudType){

    if(msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnSrvcEvl", "btnSrvcEvlYngbgs", "btnSrvcDgstfn", "btnSrvcDgstfnYngbgs", "btnBeffatInsp1", "btnBeffatInsp2", "btnBeffatInsp3"]);//버튼제어
        util.Control.setEnable(app, false, ["btnIntnetSlf", "btnIntnetObsrvr", "btnSmrtpSlf", "btnSmrtpObsrvr",  "btnChildr", "btnGamble"]);//버튼제어
        util.Control.setEnable(app, false, ["btnSrvcEvl3", "btnSrvcEvl4", "btnSrvcEvl5", "btnSrvcEvl6"]);//버튼제어

        if ("tssong" != userId && "mogefsystem" != userId && "u02tssongad" != userId ) {
        	util.Control.setVisible(app, false,  ["btnSrvcEvl4", "btnSrvcEvl6"]);
        }
    } else if(msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnSrvcEvl", "btnSrvcEvlYngbgs", "btnSrvcDgstfn", "btnSrvcDgstfnYngbgs", "btnBeffatInsp1", "btnBeffatInsp2", "btnBeffatInsp3"]);//버튼제어
        util.Control.setEnable(app, true, ["btnIntnetSlf", "btnIntnetObsrvr", "btnSmrtpSlf", "btnSmrtpObsrvr",  "btnChildr", "btnGamble"]);//버튼제어
        util.Control.setEnable(app, true, ["btnSrvcEvl3", "btnSrvcEvl4", "btnSrvcEvl5", "btnSrvcEvl6"]);//버튼제어

        if ("tssong" != userId && "mogefsystem" != userId && "u02tssongad" != userId ) {
        	util.Control.setVisible(app, false,  ["btnSrvcEvl4", "btnSrvcEvl6"]);
        }

        var dsList = app.lookup("dsList");
        if(dsList.getRowCount() > 0){

            var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
            if (dsDgnssScoreList.getRowCount() > 2) {
                util.Control.setEnable(app, true, ["btnIntnetObsrvr", "btnSmrtpObsrvr"]);//버튼제어
            } else {
                util.Control.setEnable(app, false, ["btnIntnetObsrvr", "btnSmrtpObsrvr"]);//버튼제어
            }

            var dsInfantChilList = app.lookup("dsInfantChilList");
            if (dsInfantChilList.getRowCount() > 0) {
                util.Control.setEnable(app, true, ["btnChildr"]);//버튼제어
            } else {
                util.Control.setEnable(app, false, ["btnChildr"]);//버튼제어
            }

            var dsCyberGambleList = app.lookup("dsCyberGambleList");
            if (dsCyberGambleList.getRowCount() > 0) {
                util.Control.setEnable(app, true, ["btnGamble"]);//버튼제어
            } else {
                util.Control.setEnable(app, false, ["btnGamble"]);//버튼제어
            }
        }
    }


}
exports.setDtlStts = setDtlStts;


function callList(poData1, poData2){
    caseMngNo = poData1;
    caseMngOdrno = poData2;
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO", poData1); // 사례관리번호
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);

    var dmCnctrClinicInfo = app.lookup("dmCnctrClinicInfo");
    dmCnctrClinicInfo.setValue("CASE_MNG_NO", poData1);
    dmCnctrClinicInfo.setValue("CASE_MNG_ODRNO", poData2);
    dmCnctrClinicInfo.setValue("BEFFAT_AFTFCT_SE_CD", "02");
    dmCnctrClinicInfo.setValue("USER_ID", userId);
//    doList();
    doOnLoad();

    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    setDtlStts(msCrudType);

}
exports.callList = callList;

function chkVal(){
    var dsList = app.lookup("dsList");
    if (dsList.getRowCount() > 0) { //인터넷중독 대상자 정보가 있을 때만 check
        var dsDgnssScoreList = app.lookup("dsDgnssScoreList");
        var rdbIntnetAddc = app.lookup("rdbIntnetAddc");

        if (dsDgnssScoreList.getRowCount() > 0) {   //인터넷진단 등록여부
	        if(ValueUtil.isNull(dsList.getValue(0, "AFTFCT_INTNET_DGNSS_SE_CD"))){
	            util.Msg.alert(app, "미디어과의존  위험도(종결단계)\n 인터넷과의존은 필수 입니다.");
	            return false;
	         }
		}

        if (dsDgnssScoreList.getRowCount() > 1) {   //스마트폰진단 등록여부
            if(ValueUtil.isNull(dsList.getValue(0, "AFTFCT_SMRTP_DGNSS_SE_CD"))){
                util.Msg.alert(app, "미디어과의존 위험도(종결단계) \n 스마트폰과의존은 필수 입니다.");
                return false;
             }
        }

        if (dsDgnssScoreList.getRowCount() > 2) {   //관찰자진단 등록여부
            if (ValueUtil.isNull(dsDgnssScoreList.getValue(2, "DGNSS_SCOREAR"))) {
                util.Msg.alert(app, "미디어과의존 위험도(종결단계)\n 인터넷과의존 관찰자진단을 입력해주세요.");
                return false;
            }

            if (ValueUtil.isNull(dsDgnssScoreList.getValue(3, "DGNSS_SCOREAR"))) {
                util.Msg.alert(app, "미디어과의존 위험도(종결단계) \n 스마트폰과의존 관찰자진단을 입력해주세요.");
                return false;
            }
        }

        var dsInfantChilList = app.lookup("dsInfantChilList");
        if (dsInfantChilList.getRowCount() > 0) {
            if(ValueUtil.isNull(dsList.getValue(0, "AFTFCT_CHILDR_DGNSS_SE_CD"))){
                util.Msg.alert(app, "미디어과의존 위험도(종결단계)  \n 초1미디어는 필수입니다.");
                return false;
             }

        }

        var dsCyberGambleList = app.lookup("dsCyberGambleList");
        if (dsCyberGambleList.getRowCount() > 0) {
            if(ValueUtil.isNull(dsList.getValue(0, "AFTFCT_GAMBLE_DGNSS_SE_CD"))){
                util.Msg.alert(app, "미디어과의존 위험도(종결단계)  \n 사비버도박은 필수입니다.");
                return false;
             }
        }

    }

    var dsSrvySrvc = app.lookup("dsSrvySrvc");
    var rdbEnforcYn = app.lookup("rdbEnforcYn");
    if (rdbEnforcYn.value == "Y") {
        if(dsList.getRowCount() == 0 &&
            ValueUtil.isNull(dsSrvySrvc.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            util.Msg.alert(app, "청소년안전망효과성평가 결과입력은 필수입니다.");
            return false;
        }
    }

    var rdbEnforcYn2 = app.lookup("rdbEnforcYn2");
    var dsSrvyDgstfn = app.lookup("dsSrvyDgstfn");
    if (rdbEnforcYn2.value == "Y") {
        if(dsList.getRowCount() == 0 &&
            ValueUtil.isNull(dsSrvyDgstfn.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            util.Msg.alert(app, "서비스만족도 결과입력은 필수입니다.");
            return false;
        }
    }

//필수입력 아님
//    var dsProbmStts = app.lookup("dsProbmStts"); //고위기여부
//    if (dsProbmStts.getRowCount() > 0 && dsProbmStts.getValue(0, "PROBM_STTS1") == "1") { //고위기관리 있을 때만 check
//        var rdbPtcptnYn1 = app.lookup("rdbPtcptnYn1").value;  //실시여부
//        var dsSrvyHlisk = app.lookup("dsSrvyHlisk");
//        if (rdbPtcptnYn1 != "N") {
//            if(ValueUtil.isNull(dsSrvyHlisk.getValue(1, "QESITM_SINGL_RSPNS_VALUE"))){
//                util.Msg.alert(app, "고위기청소년 사후관리 사후검사 결과입력은 필수입니다.");
//                return false;
//            }
//
//        }
//    }

    var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");
    dsSrvyAddtngInfo.setValue(0, "CASE_MNG_NO", caseMngNo);
    dsSrvyAddtngInfo.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);
    var dsList2 = app.lookup("dsList2");
    dsList2.addRow();
    dsList2.setValue(0, "CASE_MNG_NO", caseMngNo);
    dsList2.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);

    return true;
}
exports.chkVal = chkVal;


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

    if (dsSrvySrvc.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvySrvc.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvySrvc,
        "QUSTNB_TMPT_NM": "서비스평가-사후검사",
        "QUSTNB_NM": "서비스평가",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", "서비스평가-사후검사", 1200, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optSrvcRspns" + (i+1).toString());

                    optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }

                //서비스평가 설문
                app.lookup("dsSrvySrvc").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmSrvc").build(voReturnVal.ds2.getRowDataRanged());
            }

        }

    }, initValue);

}


///*
// * "결과입력(청소년용)" 버튼(btnSrvcEvlYngbgs)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtnSrvcEvlYngbgsClick(/* cpr.events.CMouseEvent */ e){
//    /**
//     * @type cpr.controls.Button
//     */
//    var btnSrvcEvlYngbgs = e.control;
//
//   // 조회 버튼 클릭   결과입력" 버튼(btnSrvcEvl)에서 click 이벤트  호출.
//    util.Control.dispatchEvent(app, "btnSrvcEvl", "click");
//
//}


/**
 * "결과입력" 버튼(btnSrvcDgstfn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSrvcDgstfnClick(/* cpr.events.CMouseEvent */ e){
    /**
     * @type cpr.controls.Button
     */
    var btnSrvcDgstfn = e.control;

    var rdbEnforcYn2 = app.lookup("rdbEnforcYn2");

    if (rdbEnforcYn2.value != "Y") {
        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
        rdbEnforcYn2.focus();
        return false;
    }

    var dsSrvyDgstfn = app.lookup("dsSrvyDgstfn");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyDgstfn.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyDgstfn.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyDgstfn,
        "QUSTNB_TMPT_NM": "서비스만족도",
        "QUSTNB_NM": "서비스만족도",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", "서비스만족도", 1200, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optDgstfnRspns" + (i+1).toString());

                    optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                }

                //서비스만족도 설문
                app.lookup("dsSrvyDgstfn").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmDgstfn").build(voReturnVal.ds2.getRowDataRanged());
            }

        }

    }, initValue);

}


/**
 * "사전검사" 버튼(btnBeffatInsp1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnBeffatInsp1Click(e){
    var btnBeffatInsp1 = e.control;

    var rdbPtcptnYn = app.lookup("rdbPtcptnYn1");

    if (rdbPtcptnYn.value != "Y") {
        util.Msg.alert(app, "참여  선택을 먼저 해주세요.");
        rdbPtcptnYn.focus();
        return false;
    }

    var dsSrvyHlisk = app.lookup("dsSrvyHlisk");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyHlisk.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyHlisk.getValue(0, "QUSTNB_MNG_NO");
    }

    var headerTitle = "고위기 청소년 사후관리 사전검사(자살)";

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyHlisk,
        "QUSTNB_TMPT_NM": headerTitle,
        "QUSTNB_NM": "고위기",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", headerTitle, 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optHliskRspns" + (i+1).toString());
                    if (i == 0 ) {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_RSPNS_CN");
                    } else {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    }

                }
                //고위기 설문
                app.lookup("dsSrvyHlisk").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmHlisk").build(voReturnVal.ds2.getRowDataRanged());
            }


        }

    }, initValue);

}

/**
 * "사전검사" 버튼(btnBeffatInsp2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnBeffatInsp2Click(e){
    var btnBeffatInsp2 = e.control;

    var rdbPtcptnYn2 = app.lookup("rdbPtcptnYn2");

    if (rdbPtcptnYn2.value != "Y") {
        util.Msg.alert(app, "참여  선택을 먼저 해주세요.");
        rdbPtcptnYn2.focus();
        return false;
    }

    var dsSrvyHlisk2 = app.lookup("dsSrvyHlisk2");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyHlisk2.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyHlisk2.getValue(0, "QUSTNB_MNG_NO");
    }

    var headerTitle = "고위기 청소년 사후관리 사전검사(자해)";

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyHlisk2,
        "QUSTNB_TMPT_NM": headerTitle,
        "QUSTNB_NM": "고위기",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", headerTitle, 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optHliskRspns" + (i+21).toString());
                    if (i == 0 ) {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_RSPNS_CN");
                    } else {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    }

                }
                //고위기 설문
                app.lookup("dsSrvyHlisk2").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmHlisk2").build(voReturnVal.ds2.getRowDataRanged());
            }
        }

    }, initValue);

}

/**
 * "사전검사" 버튼(btnBeffatInsp3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnBeffatInsp3Click(e){
    var btnBeffatInsp3 = e.control;

    var rdbPtcptnYn3 = app.lookup("rdbPtcptnYn3");

    if (rdbPtcptnYn3.value != "Y") {
        util.Msg.alert(app, "참여  선택을 먼저 해주세요.");
        rdbPtcptnYn3.focus();
        return false;
    }

    var dsSrvyHlisk3 = app.lookup("dsSrvyHlisk3");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = "";                        //설문지관리번호

    if (dsSrvyHlisk3.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyHlisk3.getValue(0, "QUSTNB_MNG_NO");
    }

    var headerTitle = "고위기 청소년 사후관리 사전검사(폭력)";

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(4, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyHlisk3,
        "QUSTNB_TMPT_NM": headerTitle,
        "QUSTNB_NM": "고위기",
    };

    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", headerTitle, 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save" ) {
                for (var i = 0; i <voReturnVal.dsList.getRowCount(); i++) {
                    var optRspns = app.lookup("optHliskRspns" + (i+31).toString());
                    if (i == 0 ) {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_RSPNS_CN");
                    } else {
                        optRspns.value = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    }

                }

                //고위기 설문
                app.lookup("dsSrvyHlisk3").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmHlisk3").build(voReturnVal.ds2.getRowDataRanged());
            }


        }

    }, initValue);

}


/*
 * "자가진단 등록" 버튼(btnIntnetSlf)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIntnetSlfClick(e){
    var btnIntnetSlf = e.control;

    var dsList = app.lookup("dsList"); //인터넷대상자
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(5, "ADDTNG_MNG_VALUE1"),
        "SCHL_SE_CD" : dsList.getValue(0, "SCHL_SE_CD"),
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

                dsDgnssScoreList.setValue(0, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", voReturnVal.intnetResult);
//                dsDgnssScoreList.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);

                if (ValueUtil.isNull(dsList.getValue(0, "SCHL_SE_CD"))) {
                    dsList.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);
                }

                app.lookup("rdbIntnetAddc").value = voReturnVal.intnetResult; //인터넷진단결과

                util.Control.redraw(app, "grp4");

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

    var dsList = app.lookup("dsList"); //인터넷대상자
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    var initValue = {
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(5, "ADDTNG_MNG_VALUE1"),
        "SCHL_SE_CD" : dsList.getValue(0, "SCHL_SE_CD"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 2
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/kObsrvrPopup", "인터넷관찰자진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsDgnssScoreList.setValue(2, columnNames[i+2], rspnsValue);

                }

                dsDgnssScoreList.setValue(2, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(2, "DGNSS_SCOREAR", voReturnVal.intnetResult);
                dsDgnssScoreList.setValue(2, "SCHL_SE_CD", voReturnVal.gradeSe);

                if (ValueUtil.isNull(dsList.getValue(0, "SCHL_SE_CD"))) {
                    dsList.setValue(0, "SCHL_SE_CD", voReturnVal.gradeSe);
                }

                util.Control.redraw(app, "grp4");
                //app.lookup("rdbIntnetAddc").value = voReturnVal.intnetResult; //인터넷진단결과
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
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(5, "ADDTNG_MNG_VALUE2"),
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

                dsDgnssScoreList.setValue(1, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", voReturnVal.intnetResult);

                app.lookup("rdbSmrtpAddc").value = voReturnVal.intnetResult; //스마트폰진단결과

                util.Control.redraw(app, "grp4");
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
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(5, "ADDTNG_MNG_VALUE2"),
        "dsDgnssScoreList" : dsDgnssScoreList,
        "dgnssExmn" : 3
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/sObsrvrPopup", "스마트폰관찰진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                var columnNames = dsDgnssScoreList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsDgnssScoreList.setValue(3, columnNames[i+2], rspnsValue);
                }

                dsDgnssScoreList.setValue(3, "DGNSS_SCORETOT", voReturnVal.intnetTot);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA1", voReturnVal.intnetA1);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA2", voReturnVal.intnetA2);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA3", voReturnVal.intnetA3);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREA4", voReturnVal.intnetA4);
                dsDgnssScoreList.setValue(3, "DGNSS_SCOREAR", voReturnVal.intnetResult);

                app.lookup("rdbSmrtpAddc").value = voReturnVal.intnetResult; //스마트폰진단결과

                util.Control.redraw(app, "grp4");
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
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(5, "ADDTNG_MNG_VALUE3"),
        "dsInfantChilList" : dsInfantChilList
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/chidlrInspPopup", "초1 미디어 진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                var columnNames = dsInfantChilList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsInfantChilList.setValue(0, columnNames[i+2], rspnsValue);
                }

                dsInfantChilList.setValue(0, "DGNSS_SCORETOT", voReturnVal.srvyTotal);
                dsInfantChilList.setValue(0, "DGNSS_SCOREAR", voReturnVal.srvyResult);

                app.lookup("rdbChildrAddc").value = voReturnVal.srvyResult; //초1 미디어 진단 결과

                util.Control.redraw(app, "grp4");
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
        "QUSTNB_MNG_NO": dsQustnbKnd.getValue(5, "ADDTNG_MNG_VALUE4"),
        "dsCyberGambleList" : dsCyberGambleList
    };

    util.Dialog.open(app, "app/cysns/casemng/casetrmn/cyberGamblePopup", "사이버 도박 진단 등록", 1000, 760, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            if (voReturnVal.rtnType == "Save") {

                var columnNames = dsCyberGambleList.getColumnNames();

                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {

                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    dsCyberGambleList.setValue(0, columnNames[i+2], rspnsValue);
                }

                dsCyberGambleList.setValue(0, "DGNSS_SCORETOT", voReturnVal.srvyTotal);
                dsCyberGambleList.setValue(0, "DGNSS_SCOREAR", voReturnVal.srvyResult);

                app.lookup("rdbGambleAddc").value = voReturnVal.srvyResult; //사이버 도박 진단 결과
                util.Control.redraw(app, "grp4");
            }
        }

    }, initValue);

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbIntnetAddcSelectionChange(e){
    var rdbIntnetAddc = e.control;

    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    if (rdbIntnetAddc.value != dsDgnssScoreList.getValue(0, "DGNSS_SCOREAR") ) { //미파악 직접입력

        var columnNames = dsDgnssScoreList.getColumnNames();

        for (var i = 0; i < 21; i++) {
            dsDgnssScoreList.setValue(0, columnNames[i+2], "");
        }

        dsDgnssScoreList.setValue(0, "DGNSS_SCOREAR", rdbIntnetAddc.value);
    }

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbSmrtpAddcSelectionChange(e){
    var rdbSmrtpAddc = e.control;

    var dsDgnssScoreList = app.lookup("dsDgnssScoreList");

    if (rdbSmrtpAddc.value != dsDgnssScoreList.getValue(1, "DGNSS_SCOREAR") ) { //

        var columnNames = dsDgnssScoreList.getColumnNames();

        for (var i = 0; i < 21; i++) {
            dsDgnssScoreList.setValue(1, columnNames[i+2], "");
        }

        dsDgnssScoreList.setValue(1, "DGNSS_SCOREAR", rdbSmrtpAddc.value);
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbChildrAddcSelectionChange(e){
    var rdbChildrAddc = e.control;

    var dsInfantChilList = app.lookup("dsInfantChilList");

    if (rdbChildrAddc.value != dsInfantChilList.getValue(0, "DGNSS_SCOREAR") ) { //

        var columnNames = dsInfantChilList.getColumnNames();

        for (var i = 0; i < 11; i++) {
            dsInfantChilList.setValue(0, columnNames[i+2], "");
        }

        dsInfantChilList.setValue(0, "DGNSS_SCOREAR", rdbChildrAddc.value);
    }

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbGambleAddcSelectionChange(e){
    var rdbGambleAddc = e.control;

    var dsCyberGambleList = app.lookup("dsCyberGambleList");
    if (rdbGambleAddc.value != dsCyberGambleList.getValue(0, "DGNSS_SCOREAR") ) { //

        var columnNames = dsCyberGambleList.getColumnNames();

        for (var i = 0; i < 12; i++) {
            dsCyberGambleList.setValue(0, columnNames[i+2], "");
        }

        dsCyberGambleList.setValue(0, "DGNSS_SCOREAR", rdbGambleAddc.value);
    }

}


function fnSrvyAddtngInfo() {
    var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");

}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbEnforcYnSelectionChange(e){
    var rdbEnforcYn = app.lookup("rdbEnforcYn");
    var dsList = app.lookup("dsList");
    var dsSrvySrvc = app.lookup("dsSrvySrvc");
    var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");

    if (rdbEnforcYn.value == "Y") {
        util.Control.setReadOnly(app, false, "dti5");
        dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD1", svToday);
    } else {
        //청소년안전망효과성평가 설문에 응시하지 않은 경우.
        if(ValueUtil.isNull(dsSrvySrvc.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD1", null);
            util.Control.setReadOnly(app, true, "dti5");
        } else {
            rdbEnforcYn.value = "Y";
            util.Msg.alert(app, "청소년안전망효과성평가를 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;
        }
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbEnforcYn2SelectionChange(e){
    var rdbEnforcYn2 = app.lookup("rdbEnforcYn2");
    var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");
    var dsSrvyDgstfn = app.lookup("dsSrvyDgstfn");

    if (rdbEnforcYn2.value == "Y") {
        util.Control.setReadOnly(app, false, "dti2");
        dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD2", svToday);
    } else {
        //서비스만족도평가 설문에 응시하지 않은 경우.
        if(ValueUtil.isNull(dsSrvyDgstfn.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD2", null);
            util.Control.setReadOnly(app, true, "dti2");
        } else {
            rdbEnforcYn2.value = "Y";
            util.Msg.alert(app, "서비스만족도평가를 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;
        }
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbPtcptnYn1SelectionChange(e){
    var rdbPtcptnYn1 = app.lookup("rdbPtcptnYn1");
    var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");
    var dsSrvyHlisk = app.lookup("dsSrvyHlisk");

    if (rdbPtcptnYn1.value == "Y") {
        util.Control.setReadOnly(app, false, "dti3");
        dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD3", svToday);
    } else {
        //고위기청소년(자살) 설문에 응시하지 않은 경우.
        if(ValueUtil.isNull(dsSrvyHlisk.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD3", null);
            util.Control.setReadOnly(app, true, "dti3");
        } else {
            rdbPtcptnYn1.value = "Y";
            util.Msg.alert(app, "고위기청소년(자살)를 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;
        }
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbPtcptnYn2SelectionChange(e){
    var rdbPtcptnYn2 = app.lookup("rdbPtcptnYn2");
    var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");
    var dsSrvyHlisk2 = app.lookup("dsSrvyHlisk2");

    if (rdbPtcptnYn2.value == "Y") {
        dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD4", svToday);
        util.Control.setReadOnly(app, false, "dti4");
    } else {
        //고위기청소년(자살) 설문에 응시하지 않은 경우.
        if(ValueUtil.isNull(dsSrvyHlisk2.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD4", null);
            util.Control.setReadOnly(app, true, "dti4");
        } else {
            rdbPtcptnYn2.value = "Y";
            util.Msg.alert(app, "고위기청소년(자해)을 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;
        }
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbPtcptnYn3SelectionChange(e){
    var rdbPtcptnYn3 = app.lookup("rdbPtcptnYn3");
    var dsSrvyAddtngInfo = app.lookup("dsSrvyAddtngInfo");
    var dsSrvyHlisk3 = app.lookup("dsSrvyHlisk3");

    if (rdbPtcptnYn3.value == "Y") {
        dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD5", svToday);
        util.Control.setReadOnly(app, false, "dti6");
    } else {
        //고위기청소년(자살) 설문에 응시하지 않은 경우.
        if(ValueUtil.isNull(dsSrvyHlisk3.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))){
            dsSrvyAddtngInfo.setValue(0, "TRMN_SRVY_ADDTNG_INFO_YMD5", null);
            util.Control.setReadOnly(app, true, "dti6");
        } else {
            rdbPtcptnYn3.value = "Y";
            util.Msg.alert(app, "고위기청소년(폭력)을 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;
        }
    }
}

/*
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
    		if ("02" == dsCnctrClinicSrvy.getValue(i, "BEFFAT_AFTFCT_SE_CD") && "01" == dsCnctrClinicSrvy.getValue(i, "CLINIC_INSP_SE_CD")) { // 사전 여부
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
    		if ("02" == dsCnctrClinicSrvy.getValue(i, "BEFFAT_AFTFCT_SE_CD") && "02" == dsCnctrClinicSrvy.getValue(i, "CLINIC_INSP_SE_CD")) { // 사전 여부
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
