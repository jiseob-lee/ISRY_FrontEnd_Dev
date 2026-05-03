/************************************************
 * @파일명 : Untitled2.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 4. 18. 오후 5:41:38
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var caseMngNo = "";
var caseMngOdrno = "";
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//오늘날짜 설정
var sFormat      = app.getAppProperty("format");
var sTodayDate   = moment().format(sFormat);
var sToday       = sTodayDate.substring(0,4)+sTodayDate.substring(5,7)+sTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(초기 - true, 조회 - false 구분값 넘김)
 */
function doOnLoad(psStatus) {
    
    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            doList();
            util.Control.redraw(app, "grpData");
        }
    });
    
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    
		    getCaseInfo(); //사례상세
		    getAsessRcord(); //사정기록
            getCrisisScrenn(); //위기스크리닝
		    getTrlEmt(); //심리정서환경척도
		    getSprtPensn(); //자립지원
            
            getSrvyResult(); //설문지 가져오기 - 사정도구, 척도
            visibleControl();
            
            getUnitSystemRegionInst();
            app.lookup("grpData").redraw();		    
		}
	});
}


/**
 * 사례상세(CaseInfo) 조회
 */
function getCaseInfo() {
    var dsList = app.lookup("dsList"); //사례정보
    
    if (dsList.getRowCount() == 0) {
        dsList.addRow();
    } else {
        // 최초가출시기                      
        util.Control.dispatchEvent(app, "rdbEraSchl", "selection-change");
    }
    
    
}

/**
 * 사정기록 조회
 */
function getAsessRcord() {
    var dsAsessRcordList = app.lookup("dsAsessRcordList");

    if (dsAsessRcordList.getRowCount() == 0){
        dsAsessRcordList.addRow();
    }
    
}

/**
 * 위기스크리닝 등록화면 구성
 */
function getCrisisScrenn() {
    
    var dsCrisisScoreList = app.lookup("dsCrisisScoreList");
    if(dsCrisisScoreList.getRowCount() == 0){
        //dsList.addRow();
        //dsList.setValue(0, "CASE_MNG_NO", caseMngNo);
        //dsList.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);
    } else {
        var dmCrisisScrennList = app.lookup("dmCrisisScrennList");

        for(var i = 0; i < dsCrisisScoreList.getRowCount(); i++){
            dmCrisisScrennList.setValue(dsCrisisScoreList.getValue(i, "CRISIS_SCRENN_SCORE_SE_CD"), dsCrisisScoreList.getValue(i, "CRISIS_SCRENN_EVL_SCORE"));
        }
    }
    
    var dsCrisisResultList = app.lookup("dsCrisisResultList");
    if(dsCrisisResultList.getRowCount() == 0){
        dsCrisisResultList.addRow();
        util.Control.setReadOnly(app, false, "cmbCrisisScrenn");
    } else {
        util.Control.setReadOnly(app, true, "cmbCrisisScrenn");
    }
    
    setGrpCrisisScrenn(dsCrisisResultList.getValue(0, "CRISIS_SCRENN_SE_CD")); 
    
    if (!ValueUtil.isNull(dsCrisisResultList.getValue(0, "INSP_YMD"))) {  //실시여부
        app.lookup("rdbEnforcYn").value = "Y";
    } else {
        app.lookup("rdbEnforcYn").value = "";
    }
    
    util.Control.redraw(app, "grpCaseInfo1");
    
}


/**
 * 심리정서환경 척도
 */
function getTrlEmt() {
    
    var dsTrlEmtList = app.lookup("dsTrlEmtList"); //심리정서환경척도
    if (dsTrlEmtList.getRowCount() == 0) {
        dsTrlEmtList.addRow();
    }
    
    util.Control.redraw(app, "grp15");
    
}

/**
 * 자립지원수당 조회
 */
function getSprtPensn() {

    var dsSprtPensnList = app.lookup("dsSprtPensnList");
    if (dsSprtPensnList.getRowCount() > 0) {
        var rdbLcgovSe = app.lookup("rdbLcgovSe");
        var dmSprtPensnParam = app.lookup("dmSprtPensnParam");
        
        dmSprtPensnParam.setValue("RCMDTN_INST_NO", dsSprtPensnList.getValue(0, "RCMDTN_INST_NO"));
        dmSprtPensnParam.setValue("RCMDTN_INST_NM", dsSprtPensnList.getValue(0, "RCMDTN_INST_NM"));
        dmSprtPensnParam.setValue("CTPV_SE_CD", dsSprtPensnList.getValue(0, "CTPV_SE_CD"));
        dmSprtPensnParam.setValue("SGG_CD", dsSprtPensnList.getValue(0, "SGG_CD"));
        dmSprtPensnParam.setValue("SGG_NM", dsSprtPensnList.getValue(0, "SGG_NM"));
        
        if (!ValueUtil.isNull(dsSprtPensnList.getValue(0, "CTPV_SE_CD"))) {
            rdbLcgovSe.value = "1"; //시도                             
        } else {
            rdbLcgovSe.value = "2"; //시군구                       
        } 
    }

}


/*
 * 설문결과 - 
 */
function getSrvyResult() {
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbKnd = app.lookup("dsQustnbKnd");
    var dsSrvyParam = app.lookup("dsSrvyParam");
    var grade = app.lookup("cmbGrade").value;
    var crisisScrenn = app.lookup("dsCrisisResultList").getValue(0, "CRISIS_SCRENN_SE_CD");
    
    dmSearch.setValue("CASE_MNG_NO", caseMngNo);
    dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);
    
    if (crisisScrenn == "1") { //초등학교 4학년 이하
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
        dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"));
    } else {
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE3"));
        dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE4"));
    }
    
    if (grade == "1") {
        dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
    } else {
        dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"));
    }
    
    util.Submit.send(app, "subList3", function(pbSuccess) {
        util.Control.redraw(app, "grpData");
    });
}

/*
 * visibleControl
 */
function visibleControl() {
    var dsList = app.lookup("dsList");
    
    var cmbAfruPlace = app.lookup("cmbAfruPlace"); // 가출 후 거주 상태.
    
    if (ValueUtil.isNull(dsList.getValue(0, "AFRU_LVING_PLACE_CN")) || dsList.getValue(0, "AFRU_LVING_PLACE_CN") == "") {
        util.Control.setVisible(app, false,  ["ipbAfruPlaceEtc"]);  //가출후거주 기타
    } else {
        if (cmbAfruPlace.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbAfruPlaceEtc"]);  //가출후거주 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbAfruPlaceEtc"]);  //가출후거주 기타
        }
    }
    
    var cmbAfruGetjob = app.lookup("cmbAfruGetjob");
    
    if (ValueUtil.isNull(dsList.getValue(0, "AFRU_GETJOB_CN")) || dsList.getValue(0, "AFRU_GETJOB_CN") == "") {
        util.Control.setVisible(app, false,  ["ipbAfruGetjobEtc"]);  //가출후취업 기타
    } else {
        if (cmbAfruGetjob.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbAfruGetjobEtc"]);  //가출후취업 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbAfruGetjobEtc"]);  //가출후취업 기타
        }
    }
    
    var cmbDlinqExprnc = app.lookup("cmbDlinqExprnc");
    
    if (ValueUtil.isNull(dsList.getValue(0, "DLINQ_EXPRNC_CN")) || dsList.getValue(0, "DLINQ_EXPRNC_CN") == "") {
        util.Control.setVisible(app, false,  ["ipbDlinqExprncEtc"]);  //비행경험 기타
    } else {
        if (cmbDlinqExprnc.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbDlinqExprncEtc"]);  //비행경험 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbDlinqExprncEtc"]);  //비행경험 기타
        }
    }
    
    var cmbKeenDesir = app.lookup("cmbKeenDesir");
    
    if (ValueUtil.isNull(dsList.getValue(0, "KEEN_DESIR_CN")) || dsList.getValue(0, "KEEN_DESIR_CN") == "") {
        util.Control.setVisible(app, false,  ["ipbKeenDesirEtc"]);  //지원욕구 기타
    } else {
        if (cmbKeenDesir.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbKeenDesirEtc"]);  //지원욕구 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbKeenDesirEtc"]);  //지원욕구 기타
        }
    }
    
    app.lookup("grpData").redraw();
}

/**
 * getUnitSystemRegionInst
 */
function getUnitSystemRegionInst() {
    
    var dsOrganization = app.lookup("dsOrganization");
    dsOrganization.clearFilter();
    
    var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
    // var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    dsOrgRegionSido.clear();
    // dsOrgRegionSgg.clear();
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas.length", rowDatas.length);
    var arrTmp = new Array();
    for (var i = 0; i < rowDatas.length; i++) {
        if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
            var newRowData = {
                "CTPV_NM": rowDatas[i]["CTPV_NM"],
                "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"],
                "SGG_CD": rowDatas[i]["SGG_CD"].substring(0, 2)
            };
            //console.log("newRowData", newRowData);
            dsOrgRegionSido.pushRowData(newRowData);
            dsOrgRegionSido.commit();
            arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
        }
    }
}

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
    
    if (agea >= 12) { //5학년이상
        return "2";
    }  else {
        return "1";
    }
}


/**
 * 13세이상 유무 판단
 * @param   
 */
function getAge() {
    
    var trprBrthYear = "";
    //오늘날짜 설정
    var toYear = moment().format("YYYY");
 
    //대상자기본정보 사례종료일자 셋팅
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsDetailInfo") {
                trprBrthYear  = ctrl.getValue(0, "TRPR_BRTH_YMD").substring(0, 4);
                console.log(ctrl.getValue(0, "TRPR_NM_ENCPT"));
            }
        }
    });

    var agea = ValueUtil.fixNumber(toYear) - ValueUtil.fixNumber(trprBrthYear); //년나이
    
    if (agea >= 9 && agea < 13) {
        return "1";
    } else if (agea >= 13 && agea < 25) { //13세이상
        return "2";
    }  else  {
        return "0";
    }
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
function setDtlStts(msCrudType) {
    
    if (msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btnTrlEmt", "btnCrisisScrenn"]); //버튼제어
    } else if (msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnTrlEmt", "btnCrisisScrenn"]); //버튼제어
    }
    visibleControl();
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
    app.lookup("dsAsessRcordList").clearData();
    
    doOnLoad(true);

}

function callList(poData1, poData2){
    caseMngNo = poData1;
    caseMngOdrno = poData2;
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO", poData1); // 사례관리번호
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("unitTaskWork", untTaskwk);    /* 단위시스템*/
    
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);

    doOnLoad(false); //조회
    
    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    
    setDtlStts(msCrudType);
    
}
exports.callList = callList;

function chkVal(){
    
    //사례정보 항목 check
    if (!checkCaseInfo()) return false;
    
    //사정기록 항목 check 20230510 Taesoo Song 추가
    if (!checkAsessRecordInfo()) return false;
    
    //쉼터사례정보 항목 check
    if (!checkSheltrInfo()) return false;

    //자립지원수당 항목 check
    if (!checkSprtPensn()) return false;

    //임대주택 check
    if (!checkRthousSprt()) return false;

    //위기스트리닝 dmCrisisScrennList -> dsCrisisScoreList
    setCrisisScore();
    
    return true;
}
exports.chkVal = chkVal;


/*
 * 사례정보 항목 check
 */
function checkCaseInfo() {
    
    //if (!util.validate(app, "grpCaseInfo")) return false;
    
    var cmbAfruPlace = app.lookup("cmbAfruPlace");
    var cmbAfruGetjob = app.lookup("cmbAfruGetjob");
    var cmbDlinqExprnc = app.lookup("cmbDlinqExprnc");
    var cmbKeenDesir = app.lookup("cmbKeenDesir");
    
    var dsList = app.lookup("dsList");
    
    if(!ValueUtil.isNull(dsList.getValue(0, "AFRU_LVING_PLACE_CN"))) {
        if (cmbAfruPlace.value.indexOf("99")  != -1) { // 가출 후 거주
            if(ValueUtil.isNull(dsList.getValue(0, "AFRU_LVING_PLACE_ETC_CN"))) {
                util.Msg.alert(app, "가출 후 거주 기타 내용을 입력 해주세요.");
                app.lookup("ipbAfruPlaceEtc").focus();
                return false;
            }
        }
    }
    if(!ValueUtil.isNull(dsList.getValue(0, "AFRU_GETJOB_CN"))) {
        if (cmbAfruGetjob.value.indexOf("99")  != -1) { // 가출 후 거주
            if(ValueUtil.isNull(dsList.getValue(0, "AFRU_GETJOB_ETC_CN"))) {
                util.Msg.alert(app, "가출 후 취업 기타 내용을 입력 해주세요.");
                app.lookup("ipbAfruGetjobEtc").focus();
                return false;
            }
        }
    }
    if(!ValueUtil.isNull(dsList.getValue(0, "DLINQ_EXPRNC_CN"))) {
        if (cmbDlinqExprnc.value.indexOf("99")  != -1) { // 가출 후 거주
            if(ValueUtil.isNull(dsList.getValue(0, "DLINQ_EXPRNC_ETC_CN"))) {
                util.Msg.alert(app, "비행경험 기타 내용을 입력 해주세요.");
                app.lookup("ipbDlinqExprncEtc").focus();
                return false;
            }
        }
    }
    if(!ValueUtil.isNull(dsList.getValue(0, "KEEN_DESIR_CN"))) {
        if (cmbKeenDesir.value.indexOf("99")  != -1) { // 가출 후 거주
            if(ValueUtil.isNull(dsList.getValue(0, "KEEN_DESIR_ETC_CN"))) {
                util.Msg.alert(app, "지원욕구 기타 내용을 입력 해주세요.");
                app.lookup("ipbKeenDesirEtc").focus();
                return false;
            }
        }
    }
    
    return true;
}


/*
 * 사정기록 항목 Check
 */
function checkAsessRecordInfo() {
    // 신체장애/발달적 특징부터 가구(가정) 강점 까지 중 1개라도 입력이 되어있으면 
    // 전문가소견,위험도평가, 내부직원소견이 등록 되어야 한다고 함.
    // 그에 맞춰 validation 체크 추가.
    
    var dsAsessRcordList = app.lookup("dsAsessRcordList");
    // LRN_CN
    if (!(ValueUtil.isNull(dsAsessRcordList.getValue(0, "BDY_TROBL_CN"))) 
        || !(ValueUtil.isNull(dsAsessRcordList.getValue(0, "LRN_CN"))) 
        || !(ValueUtil.isNull(dsAsessRcordList.getValue(0, "EMTNL_SPFE_CN"))) 
        || !(ValueUtil.isNull(dsAsessRcordList.getValue(0, "TWDPSN_REL_CN"))) 
        || !(ValueUtil.isNull(dsAsessRcordList.getValue(0, "CHIL_CNFRNT_PROBM_CN"))) 
        || !(ValueUtil.isNull(dsAsessRcordList.getValue(0, "CHIL_STGTH_CN"))) 
        || !(ValueUtil.isNull(dsAsessRcordList.getValue(0, "FAM_CNFRNT_TASK_CN"))) 
        || !(ValueUtil.isNull(dsAsessRcordList.getValue(0, "FAM_STGTH_CN"))) ) {
        
        if (ValueUtil.isNull(dsAsessRcordList.getValue(0, "EXPERT_OPIN_CN"))) {
            util.Msg.alert(app, "사정기록의 전문가소견은 필수 입니다.");
            return false;
        }
        if (ValueUtil.isNull(dsAsessRcordList.getValue(0, "DGDGR_SE_CD"))) {
            util.Msg.alert(app, "사정기록의 위험도평가는 필수 입니다.");
            return false;
        }
        if (ValueUtil.isNull(dsAsessRcordList.getValue(0, "INNER_OPIN_CN"))) {
            util.Msg.alert(app, "사정기록의 내부직원소견은 필수 입니다.");
            return false;
        }
    }
    
    return true;
}

/*
 * 쉼터사례정보 항목 check
 */
function checkSheltrInfo() {

    if(ValueUtil.isNull(app.lookup("rdbSheltrTrpr").value)){
        util.Msg.alert(app, "이용구분은 필수입니다.");
        app.lookup("rdbSheltrTrpr").focus();
        return false;
    }
    
    return true;
}

/*
 * 자립지원수당 항목 check
 */
function checkSprtPensn() {

    var dsSprtPensnList = app.lookup("dsSprtPensnList");
    
    if (dsSprtPensnList.getRowCount() == 0) return true;
        
    var dmSprtPensnParam = app.lookup("dmSprtPensnParam");

    // 그리드 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    for (var i = 0; i < dsSprtPensnList.getRowCount(); i++) {
        var slfrlSptrPensn = dsSprtPensnList.getValue(i, "SLFRL_SPRT_PENSN_SE_CD");
        
        var cnt = i+1;
        if (ValueUtil.isNull(dsSprtPensnList.getValue(i, "SALARY_AMT"))) {
            if (slfrlSptrPensn == "01" || slfrlSptrPensn == "02" || slfrlSptrPensn == "05") {
                util.Msg.alert(app, "자립지원수당의 " + cnt + "번째 행에서 급여액은  필수입니다.", null, function() {
                    util.Tab.setSelectedTabItemById(app, "tabContents", 3);
                });
                return false;
            }
        }

        if (ValueUtil.isNull(dsSprtPensnList.getValue(i, "SLFRL_SPRT_CS_SE_CD"))) {
            if (slfrlSptrPensn == "02" || slfrlSptrPensn == "03" || slfrlSptrPensn == "04") {
                util.Msg.alert(app, "자립지원수당의 " + cnt + "번째 행에서 구분사유는  필수입니다.", null, function() {
                    util.Tab.setSelectedTabItemById(app, "tabContents", 3);
                });
                return false;
            }
        }

        if (ValueUtil.isNull(dsSprtPensnList.getValue(i, "RCMDTN_INST_NO"))) {
            if (slfrlSptrPensn == "02" || slfrlSptrPensn == "03" || slfrlSptrPensn == "04") {
                util.Msg.alert(app, "자립지원수당의 " + cnt + "번째 행에서 추천쉼터는  필수입니다.", null, function() {
                    util.Tab.setSelectedTabItemById(app, "tabContents", 3);
                });
                return false;
            }
        }
    }
    
//    for (var i = 0; i < dsSprtPensnList.getRowCount(); i++) {
//        dsSprtPensnList.setValue(i, "RCMDTN_INST_NO", dmSprtPensnParam.getValue("RCMDTN_INST_NO"));
//        dsSprtPensnList.setValue(i, "CTPV_SE_CD", dmSprtPensnParam.getValue("CTPV_SE_CD"));
//        dsSprtPensnList.setValue(i, "SGG_CD", dmSprtPensnParam.getValue("SGG_CD"));
//    }

    return true;
}

/*
 * 임대주택 항목 check
 */
function checkRthousSprt() {

    var dsRthousSprtList = app.lookup("dsRthousSprtList");

    if (dsRthousSprtList.getRowCount() == 0) return true;

    // 그리드 유효성 체크
    if (!util.validate(app, "grdList3")) return false;

    for (var i = 0; i < dsRthousSprtList.getRowCount(); i++) {
        var ctrtMdstrm = dsRthousSprtList.getValue(i, "CTRT_MDSTRM_END_YMD");
        var ctrlEndYmd = dsRthousSprtList.getValue(i, "CTRT_END_YMD");

        if (!ValueUtil.isNull(ctrtMdstrm) && !ValueUtil.isNull(ctrlEndYmd)) {
            if (ctrtMdstrm >  ctrlEndYmd) {
                util.Msg.alert(app, "임대주택지원의" + i+1 + "번째 데이터에서 계약중도종료일자는 계약종료일자보다 클 수 없습니다.");
                return false;
            }
        }
    }

    return true;

}

/*
 * 위기스트리닝 dmCrisisScrennList -> dsCrisisScoreList
 */
function setCrisisScore() {
    
    var dsCrisisScoreList = app.lookup("dsCrisisScoreList");
    var dmCrisisScrennList = app.lookup("dmCrisisScrennList");
    var dmColumn = dmCrisisScrennList.getColumnNames();
    var j = 0;
    for(var i = 0; i < dmColumn.length; i++){
        if(!ValueUtil.isNull(dmCrisisScrennList.getValue(dmColumn[i]))){
            var newRowData = {
                "CASE_MNG_NO": caseMngNo,
                "CASE_MNG_ODRNO": caseMngOdrno,
                "CRISIS_SCRENN_SCORE_SE_CD": dmColumn[i],
                "CRISIS_SCRENN_EVL_SCORE": dmCrisisScrennList.getValue(dmColumn[i])
            };
            
            dsCrisisScoreList.insertRowData(j, false, newRowData);
            j++;
        }
    }
    
}


/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipbSheltrNmSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipbSheltrNm = e.control;
    
    var initValue = {
        LINK_UNT_TASKWK_SE_CD : "U04"
    };
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관 검색 팝업", 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            var dmSprtPensnParam = app.lookup("dmSprtPensnParam");
            dmSprtPensnParam.setValue("RCMDTN_INST_NO", voReturnVal.getValue("INST_NO")); //기관번호
            dmSprtPensnParam.setValue("RCMDTN_INST_NM", voReturnVal.getValue("INST_NM")); //기관명

            util.Control.redraw(app, "grpData");
        }
        
    }, initValue);
}


/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdbLcgovSeItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdbLcgovSe = e.control;
    
    console.log(rdbLcgovSe.value);

    if (rdbLcgovSe.value == "1") { //시도1
        util.Control.setReadOnly(app, false, "cmbLcgovse");
        util.Control.setReadOnly(app, true, "sipbLcgovSe");
    } else {
        util.Control.setReadOnly(app, true, "cmbLcgovse");
        util.Control.setReadOnly(app, false, "sipbLcgovSe");
    }
    
}


/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipbLcgovSeSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipbLcgovSe = e.control;

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/SiGunGu", "시군구 팝업", 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)) {

            var dmSprtPensnParam = app.lookup("dmSprtPensnParam");
            dmSprtPensnParam.setValue("SGG_CD", voReturnVal.getValue("SGG_CD")); //시군구코드
            var ctpvSggNm = voReturnVal.getValue("CTPV_NM") + " " + voReturnVal.getValue("SGG_NM"); //시도 시군구명
            
            dmSprtPensnParam.setValue("SGG_NM", ctpvSggNm); //시도 시군구명
            util.Control.redraw(app, "grpData");

        }
    }, {"orgCode" : ""});
    
}


/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipbRentPstAddrSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipbRentPstAddr = e.control;
    
    var rowIndex = app.lookup("grdList3").getSelectedRowIndex();

    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            var dsRthousSprtList = app.lookup("dsRthousSprtList");

            dsRthousSprtList.setValue(rowIndex, "RENT_PST_ADDR", returnValue.getValue("ROAD_ADDR"));//주소
            dsRthousSprtList.setValue(rowIndex, "RENT_ADDR", returnValue.getValue("DETAIL_ADDR"));//상세주소
            
            util.Control.redraw(app, "grpData");
        }
    });
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSprtPensnSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbSprtPensn = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    util.Grid.setCellValue(app, "grdList", "SLFRL_SPRT_CS_SE_CD", "", vnRowIdx); //구분사유
    
    var filterValue = cmbSprtPensn.value;
    var dsSlfrlSprtPensn = app.lookup("dsSlfrlSprtPensn");
    dsSlfrlSprtPensn.setFilter("CMMNS_CD_VALUE == '" + filterValue + "'");
    var cmmsNm = dsSlfrlSprtPensn.getValue(0, "CMMNS_CD_VALUE_NM");
    
    var grdList = app.lookup("grdList");
    grdList.header.getColumn(2).text = cmmsNm + "일자";
    grdList.header.getColumn(3).text = "수당지급" + cmmsNm + "월";
    
    dsSlfrlSprtPensn.clearFilter();
    
}


/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    var rowData = app.lookup("grdList").getSelectedRow().getRowData();
    
    if(ValueUtil.isNull(rowData["SLFRL_SPRT_PENSN_SE_CD"])) {
        grdList.header.getColumn(2).text = "일자";
        grdList.header.getColumn(3).text = "수당지급월";
        return true;
    }
    
    var filterValue = rowData["SLFRL_SPRT_PENSN_SE_CD"];
    var dsSlfrlSprtPensn = app.lookup("dsSlfrlSprtPensn");
    dsSlfrlSprtPensn.setFilter("CMMNS_CD_VALUE == '" + filterValue + "'");
    var cmmsNm = dsSlfrlSprtPensn.getValue(0, "CMMNS_CD_VALUE_NM");
    
    var grdList = app.lookup("grdList");
    grdList.header.getColumn(2).text = cmmsNm + "일자";
    grdList.header.getColumn(3).text = "수당지급" + cmmsNm + "월";
    
    dsSlfrlSprtPensn.clearFilter();
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbEraSchlSelectionChange(e){
    var rdbEraSchl = e.control;
    
    if(rdbEraSchl.value != "01"){
        app.lookup("cmbEraGrade").setFilter("value == '01' || value == '02' || value == '03'");
    } else {
        app.lookup("cmbEraGrade").clearFilter();
    }
    
    if(rdbEraSchl.value == "99"){
        util.Control.setVisible(app, false,  ["cmbEraGrade"]);    //학년
        util.Control.setVisible(app, true,  ["ipbEraSchlEtcCn"]); //학년기타내용
    } else {
        app.lookup("ipbEraSchlEtcCn").value = "";
        util.Control.setVisible(app, true,  ["cmbEraGrade"]);    //학년
        util.Control.setVisible(app, false,  ["ipbEraSchlEtcCn"]); //학년기타내용
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbAfruPlaceSelectionChange2(e){
    var cmbAfruPlace = e.control;
    if (!ValueUtil.isNull(cmbAfruPlace.value)) {
        if (cmbAfruPlace.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbAfruPlaceEtc"]);  //가출후거주 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbAfruPlaceEtc"]);  //가출후거주 기타
            app.lookup("ipbAfruPlaceEtc").value = "";
        }     
    } else {
        util.Control.setVisible(app, false,  ["ipbAfruPlaceEtc"]);  //가출후거주 기타
        app.lookup("ipbAfruPlaceEtc").value = "";
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbAfruGetjobSelectionChange(e){
    var cmbAfruGetjob = e.control;
    
    if (!ValueUtil.isNull(cmbAfruGetjob.value)) {
        if (cmbAfruGetjob.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbAfruGetjobEtc"]);  //가출후취직 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbAfruGetjobEtc"]);  //가출후취직 기타
            app.lookup("ipbAfruGetjobEtc").value = "";
        }     
    } else {
        util.Control.setVisible(app, false,  ["ipbAfruGetjobEtc"]);  //가출후취직 기타
        app.lookup("ipbAfruGetjobEtc").value = "";
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDlinqExprncSelectionChange(e){
    var cmbDlinqExprnc = e.control;
    
    if (!ValueUtil.isNull(cmbDlinqExprnc.value)) {
        if (cmbDlinqExprnc.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbDlinqExprncEtc"]);  //비행경험 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbDlinqExprncEtc"]);  //비행경험 기타
            app.lookup("ipbDlinqExprncEtc").value = "";
        }     
    } else {
            util.Control.setVisible(app, false,  ["ipbDlinqExprncEtc"]);  //비행경험 기타
            app.lookup("ipbDlinqExprncEtc").value = "";
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbKeenDesirSelectionChange(e){
    var cmbKeenDesir = e.control;

    if (!ValueUtil.isNull(cmbKeenDesir.value)) {
        if (cmbKeenDesir.value.indexOf("99")  != -1) {
            util.Control.setVisible(app, true,  ["ipbKeenDesirEtc"]);  //지원욕구 기타
        } else {
            util.Control.setVisible(app, false,  ["ipbKeenDesirEtc"]);  //지원욕구 기타
            app.lookup("ipbKeenDesirEtc").value = "";
        }     
    } else {
            util.Control.setVisible(app, false,  ["ipbKeenDesirEtc"]);  //비행경험 기타
            app.lookup("ipbKeenDesirEtc").value = "";
    }
    
}

/*
 * "등록" 버튼(btnTrlEmt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrlEmtClick(e){
    var btnTrlEmt = e.control;

    var dsSrvyTrlEmt = app.lookup("dsSrvyTrlEmt");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbTempMngNo = ""; //설문지템프관리번호
    var qustnbMngNo = ""; //설문지관리번호
    var grade = app.lookup("cmbGrade").value;
    
    if (ValueUtil.isNull(grade)) {
        util.Msg.alert(app, "심리정서환경척도 구분을 선택해주세요.");
        return;
    }
    
    if (grade == "1") {
        qustnbTempMngNo = dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1");
    } else {
        qustnbTempMngNo = dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE2");
    }

    if (dsSrvyTrlEmt.getRowCount() > 0) {
        qustnbMngNo = dsSrvyTrlEmt.getValue(0, "QUSTNB_MNG_NO");
    }
    
    var initValue = {
        "QUSTNB_TMPT_MNG_NO": qustnbTempMngNo,
        "QUSTNB_MNG_NO": qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyTrlEmt,
        "QUSTNB_TMPT_NM": "심리정서환경척도",
        "QUSTNB_NM": "심리정서환경척도",
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", "심리정서환경척도", 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            if (voReturnVal.rtnType == "Save") {
                
                // 심리정서환경척도
                var anxietDepres = 0;               // 1.우울불안
                var surpluGhvrAtentaCnctrImpls = 0; // 2.과잉행동·주의집중·충동
                var defianCndct = 0;                // 3.반항·품행
                var delusiAuha = 0;                 // 4.망상·환청
                var addc = 0;                       // 5.중독
                var sucdeSlfijr = 0;                // 6.자살·자해
                var housekEnvrn = 0;                // 7.가정환경
                var fridaEnvrn = 0;                 // 8.또래관계
                var rgnSoctyEnvrn = 0;              // 9.지역사회환경
                var prtctnFctr = 0;                 // 10.보호요인
                var parntsSndterRel = 0;            // 11.부모·자녀관계
                
                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {
                    
                    var rspnsValue = Number(voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE"));

                    if (grade == "1") {
                        if (i == 0 || i == 1 || i == 9  || i == 10 || i == 13 || i == 18 || i == 20 || i == 23 ) {  //1.우울불안
                            anxietDepres += rspnsValue; 
                        }
                        if (i == 8 || i == 12 || i == 14  || i == 15 || i == 19 || i == 21 ) {  //2.과잉행동·주의집중·충동
                            surpluGhvrAtentaCnctrImpls += rspnsValue; 
                        }
                        if (i == 7 || i == 11 || i == 22 ) {                                    // 3.반항·품행
                            defianCndct += rspnsValue; 
                        }
                        if (i == 24 || i == 25 ) {  // 5.중독
                            addc += rspnsValue; 
                        }
                        if (i == 3 || i == 4 ) {    // 8.또래관계
                            fridaEnvrn += rspnsValue; 
                        }
                        if (i == 5 || i == 6 || i == 17 ) {  // 10.보호요인
                            prtctnFctr += rspnsValue; 
                        }
                        if (i == 2 || i == 16 ) {  // 11.부모·자녀관계
                            parntsSndterRel += rspnsValue; 
                        }
                    }

                    if (grade == "2") {
                        if (i == 0 || i == 2 || i == 17  || i == 19 || i == 25 || i == 28 || i == 32 || i == 33 || 
                            i == 37 || i == 40 || i == 42) {  //1.우울불안
                            anxietDepres += rspnsValue; 
                        }
                        if (i == 1 || i == 4 || i == 7  || i == 11 || i == 23 || i == 24 || i == 38 || i == 39) {  //2.과잉행동·주의집중·충동
                            surpluGhvrAtentaCnctrImpls += rspnsValue; 
                        }
                        if (i == 6 || i == 8 || i == 13 || i == 31 || i == 34 || i == 36) { // 3.반항·품행
                            defianCndct += rspnsValue; 
                        }
                        if (i == 15 || i == 16 || i == 21) {  // 4.망상·환청
                            delusiAuha += rspnsValue; 
                        }
                        if (i == 43 || i == 44 || i == 45 || i == 46) {  // 5.중독
                            addc += rspnsValue; 
                        }
                        if (i == 47 || i == 48 || i == 49 || i == 50 || i == 51 || i == 52 || i == 53 || i == 54) {  // 6.자살·자해
                            sucdeSlfijr += rspnsValue; 
                        }
                        if (i == 9 || i == 12 || i == 20 || i == 26 || i == 41) {  // 7.가정환경
                            housekEnvrn += rspnsValue; 
                        }
                        if (i == 14 || i == 22 || i == 29) {    // 8.또래관계
                            fridaEnvrn += rspnsValue; 
                        }
                        if (i == 5 || i == 10 || i == 18) {    // 9.지역사회환경
                            rgnSoctyEnvrn += rspnsValue; 
                        }
                        if (i == 3 || i == 27 || i == 30 || i == 35) {  // 10.보호요인
                            prtctnFctr += rspnsValue; 
                        }
                    }
                }

                var dsTrlEmtList = app.lookup("dsTrlEmtList");

                dsTrlEmtList.setValue(0, "ANXIET_DEPRES_SCORE", anxietDepres);  // 1.우울불안
                dsTrlEmtList.setValue(0, "SURPLU_GHVR_ATENTA_CNCTR_IMPLS_SCORE", surpluGhvrAtentaCnctrImpls);  // 2.과잉행동·주의집중·충동
                dsTrlEmtList.setValue(0, "DEFIAN_CNDCT_SCORE", defianCndct);  // 3.반항·품행
                dsTrlEmtList.setValue(0, "DELUSI_AUHA_SCORE", delusiAuha);  // 4.망상·환청

                dsTrlEmtList.setValue(0, "ADDC_SCORE", addc);  // 5.중독
                dsTrlEmtList.setValue(0, "SUCDE_SLFIJR_SCORE", sucdeSlfijr);  // 6.자살·자해
                dsTrlEmtList.setValue(0, "HOUSEK_ENVRN_SCORE", housekEnvrn);  // 7.가정환경
                dsTrlEmtList.setValue(0, "FRIDA_ENVRN_SCORE", fridaEnvrn);  // 8.또래관계
                dsTrlEmtList.setValue(0, "RGN_SOCTY_ENVRN_SCORE", rgnSoctyEnvrn);  // 9.지역사회환경

                dsTrlEmtList.setValue(0, "PRTCTN_FCTR_SCORE", prtctnFctr);  // 10.보호요인
                dsTrlEmtList.setValue(0, "PARNTS_SNDTER_REL_SCORE", parntsSndterRel);  // 11.부모·자녀관계

                var riskGroups = "위험군"
                var standardGroups = "일반군"

                if (grade == "1") {
                    
                    dsTrlEmtList.setValue(0, "DELUSI_AUHA_RESULT_NM", "-");  // 4.망상·환청
                    dsTrlEmtList.setValue(0, "SUCDE_SLFIJR_RESULT_NM", "-"); // 6.자살·자해
                    dsTrlEmtList.setValue(0, "HOUSEK_ENVRN_RESULT_NM", "-"); // // 7.가정환경
                    dsTrlEmtList.setValue(0, "RGN_SOCTY_ENVRN_RESULT_NM", "-"); // 9.지역사회환경
                    dsTrlEmtList.setValue(0, "PRTCTN_FCTR_RESULT_NM", "-"); // 10.보호요인

                    if(anxietDepres >= 27){ // 1.불안·우울
                        dsTrlEmtList.setValue(0, "ANXIET_DEPRES_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "ANXIET_DEPRES_RESULT_NM", standardGroups);
                    }
                    if(surpluGhvrAtentaCnctrImpls >= 22){ // 2.과잉행동·주의집중·충동
                        dsTrlEmtList.setValue(0, "SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", standardGroups);
                    }
                    if(defianCndct >= 9){ // 3.반항·품행
                        dsTrlEmtList.setValue(0, "DEFIAN_CNDCT_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "DEFIAN_CNDCT_RESULT_NM", standardGroups);
                    }
                    if(addc >= 6){ // 5.중독
                        dsTrlEmtList.setValue(0, "ADDC_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "ADDC_RESULT_NM", standardGroups);
                    }
                    if(fridaEnvrn >= 7){ // 8.또래환경
                        dsTrlEmtList.setValue(0, "FRIDA_ENVRN_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "FRIDA_ENVRN_RESULT_NM", standardGroups);
                    }
                    if(parntsSndterRel >= 7){ // 11.부모자녀관계
                        dsTrlEmtList.setValue(0, "PARNTS_SNDTER_REL_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "PARNTS_SNDTER_REL_RESULT_NM", standardGroups);
                    }
                }

                if (grade == "2") {
                    dsTrlEmtList.setValue(0, "RGN_SOCTY_ENVRN_RESULT_NM", "-");  // 9.지역사회환경
                    dsTrlEmtList.setValue(0, "PRTCTN_FCTR_RESULT_NM", "-");  // 10.보호요인
                    dsTrlEmtList.setValue(0, "PARNTS_SNDTER_REL_RESULT_NM", "-");  // 11.부모·자녀관계

                    if(anxietDepres >= 42){ // 1.불안·우울
                        dsTrlEmtList.setValue(0, "ANXIET_DEPRES_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "ANXIET_DEPRES_RESULT_NM", standardGroups);
                    }
                    if(surpluGhvrAtentaCnctrImpls >= 29){ // 2.과잉행동·주의집중·충동
                        dsTrlEmtList.setValue(0, "SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "SURPLU_GHVR_ATENTA_CNCTR_IMPLS_RESULT_NM", standardGroups);
                    }
                    if(defianCndct >= 14){ // 3.반항·품행
                        dsTrlEmtList.setValue(0, "DEFIAN_CNDCT_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "DEFIAN_CNDCT_RESULT_NM", standardGroups);
                    }
                    if(delusiAuha >= 7){ // 4.망상·환청
                        dsTrlEmtList.setValue(0, "DELUSI_AUHA_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "DELUSI_AUHA_RESULT_NM", standardGroups);
                    }
                    if(addc >= 8){ // 5.중독
                        dsTrlEmtList.setValue(0, "ADDC_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "ADDC_RESULT_NM", standardGroups);
                    }
                    if(sucdeSlfijr >= 9){ // 6.자살·자해
                        dsTrlEmtList.setValue(0, "SUCDE_SLFIJR_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "SUCDE_SLFIJR_RESULT_NM", standardGroups);
                    }
                    if(housekEnvrn >= 6){ // 7.가정환경
                        dsTrlEmtList.setValue(0, "HOUSEK_ENVRN_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "HOUSEK_ENVRN_RESULT_NM", standardGroups);
                    }
                    if(fridaEnvrn >= 7){ // 8.또래환경
                        dsTrlEmtList.setValue(0, "FRIDA_ENVRN_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "FRIDA_ENVRN_RESULT_NM", standardGroups);
                    }
                }
                
                util.Control.redraw(app, "grp15");
                
                //위험요인 설문
                app.lookup("dsSrvyTrlEmt").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmTrlEmt").build(voReturnVal.ds2.getRowDataRanged());
            }

        }
        
    }, initValue);
    
}

/*
 * 탭 폴더에서 tabheader-click 이벤트 발생 시 호출.
 * 탭 아이템의 헤더 영역을 클릭하였을 때 발생하는 이벤트입니다.
 */
function onTabContentsTabheaderClick(e){
    var tabContents = e.control;

    var dsTrlEmtList = app.lookup("dsTrlEmtList");

    if (ValueUtil.isNull(dsTrlEmtList.getValue(0, "TRL_EMT_ENVRN_SE_CD_NM"))) {
        dsTrlEmtList.setValue(0, "TRL_EMT_ENVRN_SE_CD_NM", getAge());    
    }
    
    var dsCrisisResultList = app.lookup("dsCrisisResultList");
    if (ValueUtil.isNull(dsCrisisResultList.getValue(0, "CRISIS_SCRENN_SE_CD"))) {
        dsCrisisResultList.setValue(0, "CRISIS_SCRENN_SE_CD", getGrade());
    }
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e){
    var cmb5 = e.control;
    var cmb6 = app.lookup("cmb6");
    var cmb = app.lookup("cmb5");
    // cmb.value;
    var i = app.lookup("grdList").getSelectedRowIndex();
    var dsSprtPensnList = app.lookup("dsSprtPensnList");
    dsSprtPensnList.setValue(i, "CTPV_SE_CD", cmb.value);
    cmb6.value = "";
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var initValue = {};
    
    var dsSprtPensnList = app.lookup("dsSprtPensnList");
    var grdList =   app.lookup("grdList");

    var dsOrgSido    = app.lookup("dsOrgRegionSido");
    
    var idx =       app.lookup("grdList").getSelectedRowIndex();
    
    var grdCtCd = grdList.getRow(idx).getRowData().CTPV_SE_CD;
    var grdSsgCd = grdList.getRow(idx).getRowData().SGG_CD;
    
    var tmp1  = "";
    var tmp2  = "";
    
    for (var i = 0; i <= dsOrgSido.getRowCount(); i++) {
        var engCtpv = dsOrgSido.getValue(i, "ENG_CTPV_NM");
        var ctSsg     = dsOrgSido.getValue(i, "SGG_CD");
        if(grdCtCd == ctSsg){
            tmp1 = engCtpv;
            if(grdSsgCd != '' && grdSsgCd != null){
                tmp2 = grdSsgCd;
            }
        }
    }
    
    initValue = {
        "ENG_CTPV_NM" : tmp1,
        "RGN_CD" : tmp2,
        "LINK_UNT_TASKWK_SE_CD" : untTaskwk
    };
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationCenterList", "센터검색", 1200, 600, function(e) {
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            for(var i=0; i<voReturnVal.length; i++) {
                for (var j=0; j<grdList.getRowCount(); j++) {
                    var sInstNo = dsSprtPensnList.getValue(j, "RCMDTN_INST_NO");
                    var sInstNm = dsSprtPensnList.getValue(j, "RCMDTN_INST_NM");
                    
                    if (sInstNo == voReturnVal[i]["INST_NO"] && sInstNm    == voReturnVal[i]["INST_NM"]) {
                        util.Msg.alert(app, (sInstNm) +  " 해당 동일기관이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }
                
                var cnt = -1;
                if (i==0) {
                    cnt = idx;
                } else {
                    dsSprtPensnList.addRow();
                    var cnt = util.Grid.getRowCount(app, "grdList") - 1;
                }
                
                grdList.getRow(cnt).setValue("CTPV_SE_CD"              , voReturnVal[i]["CTPV_CD"]);
                grdList.getRow(cnt).setValue("RCMDTN_INST_NO"       , voReturnVal[i]["INST_NO"]);
                grdList.getRow(cnt).setValue("RCMDTN_INST_NM"       , voReturnVal[i]["INST_NM"]);
                grdList.getRow(cnt).setValue("SGG_CD"               , voReturnVal[i]["RGN_CD"]);
                
            }
        }
        util.Control.redraw(app, "grdList");     
        util.Grid.selectRow(app, "grdList", 0, false);
    }, initValue);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e){
    var cmb6 = e.control;
    var i = app.lookup("grdList").getSelectedRowIndex();
    var dsSprtPensnList = app.lookup("dsSprtPensnList");
    
    dsSprtPensnList.setValue(i, "SGG_CD", cmb6.value);
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbEnforcYnSelectionChange(e){
    var rdbEnforcYn = e.control;

    var rdbEnforcYn = app.lookup("rdbEnforcYn");
    //var dsSrvyRspnsInfo = app.lookup("dsSrvyRspnsInfo");
    var dsCrisisResultList = app.lookup("dsCrisisResultList");
    
    if (rdbEnforcYn.value == "Y") {
        util.Control.setReadOnly(app, false, "dti7");
        dsCrisisResultList.setValue(0, "INSP_YMD", sToday);
    } else {
        if (ValueUtil.isNull(dsCrisisResultList.getValue(0, "RISK_FCTR_SUM_SCORE"))){
            util.Control.setReadOnly(app, true, "dti7");
            dsCrisisResultList.setValue(0, "INSP_YMD", null);
        } else {
            util.Msg.alert(app, "위기스크리닝을 실시한 경우 미실시로 변경하실 수 없습니다.");
            return false;  
        }
    }
    
    util.Control.redraw(app, "grpCaseInfo1");
    
}

/*
 * "결과입력" 버튼(btnCrisisScrenn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCrisisScrennClick(e){
    var btnCrisisScrenn = e.control;

    var dsSrvyRisk = app.lookup("dsSrvyRisk");  //위기스크리닝 위험요인 - 설문결과
    var dsSrvyCrisis = app.lookup("dsSrvyCrisis"); //위기스크리닝 위기요인 - 설문결과
    var cmbCrisisScrenn = app.lookup("cmbCrisisScrenn"); //위기스크리닝 타입
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbTmptMngNo1 = ""; //설문템프관리번호 - 위험요인
    var qustnbTmptMngNo2 = ""; //설문템프관리번호 - 위기요인
    var qustnbMngNo1 = ""; //설문지관리번호 - 위험요인
    var qustnbMngNo2 = ""; //설문지관리번호 - 위기요인

    var rdbEnforcYn = app.lookup("rdbEnforcYn");
    
    if (rdbEnforcYn.value != "Y") {
        util.Msg.alert(app, "실시여부를 선택을 먼저 해주세요.");
        rdbEnforcYn.focus();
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
                var dmCrisisScrennList = app.lookup("dmCrisisScrennList");
                var voDmList = voReturnVal.dmList;
        
                var voDmColumn = voDmList.getColumnNames();
                var j = 0;
                for (var i = 0; i < voDmColumn.length; i++){
                    if (!ValueUtil.isNull(voDmList.getValue(voDmColumn[i]))) {
                        dmCrisisScrennList.setValue(voDmColumn[i], voDmList.getValue(voDmColumn[i]));
                    }
                }
        
                //위기스크리닝결과-결과
                var voDmList2 = voReturnVal.dmList2;
                var dsCrisisResultList = app.lookup("dsCrisisResultList");
                
                dsCrisisResultList.setValue(0, "RISK_FCTR_SUM_SCORE", voDmList2.getValue("RISK_FCTR_SUM_SCORE"));
                dsCrisisResultList.setValue(0, "RISK_FCTR_DGREE_SE_CD", voDmList2.getValue("RISK_FCTR_DGREE_SE_CD"));    
                dsCrisisResultList.setValue(0, "CRISIS_PROBM_SUM_SCORE", voDmList2.getValue("CRISIS_PROBM_SUM_SCORE"));    
                dsCrisisResultList.setValue(0, "CRISIS_PROBM_DGREE_SE_CD", voDmList2.getValue("CRISIS_PROBM_DGREE_SE_CD"));    
                dsCrisisResultList.setValue(0, "GNRLZ_CRISIS_DGREE_SE_CD", voDmList2.getValue("GNRLZ_CRISIS_DGREE_SE_CD")); 
                
                util.Control.redraw(app, "grpCaseInfo1");
            }    
        }    
    }, initValue);
    
}
