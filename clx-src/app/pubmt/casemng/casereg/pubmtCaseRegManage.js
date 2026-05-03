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
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            getCaseInfo(); //사례상세
            getCaseJgmt(); //사례판정(사정도구)
            getFctrRelm(); //자립준비척도
            getCrisisScrenn(); //위기스크리닝
            getTrlEmt(); //심리검사환경척도(사정도구)
            getSprtPensn(); //자립지원수당
            
            getSrvyResult(); //설문지 가져오기 - 사정도구, 척도
            getUnitSystemRegionInst();
            util.Control.redraw(app, "grpData");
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
        util.Control.dispatchEvent(app, "cbgRqstCsCn", "selection-change");
    }
    
}

/**
 * 사정도구(CaseJgmt)등록화면 구성
 */
function getCaseJgmt() {
    
    var dsCaseJgmt = app.lookup("dsCaseJgmtList"); //사례판정(사정도구)
    if (dsCaseJgmt.getRowCount() == 0) {
        var dsSlfrlPrpareRelm = app.lookup("dsSlfrlPrpareRelm");
        
        for (var idx = 0; idx < dsSlfrlPrpareRelm.getRowCount(); idx++) {
            app.lookup("dsCaseJgmtList").addRowData({
                "SLFRL_PRPARE_RELM_SE_CD": dsSlfrlPrpareRelm.getValue(idx, "CMMNS_CD_VALUE"),
                //                "WGHTVA_EXPRSN": "x" + dsSlfrlPrpareRelm.getValue(idx, "ADDTNG_MNG_VALUE1"),
                "PSCORE_SCORE": dsSlfrlPrpareRelm.getValue(idx, "ADDTNG_MNG_VALUE2"),
                "WGHTVA_VALUE": dsSlfrlPrpareRelm.getValue(idx, "ADDTNG_MNG_VALUE1"),
            });
        }
        if (ValueUtil.isNull(dsCaseJgmt.getValue(0, "EXMN_YMD"))) {
            dsCaseJgmt.setValue(0, "EXMN_YMD", sToday);
        }
    } else {
        util.Control.dispatchEvent(app, "ipbCnvrsnScore13", "value-change");
        util.Control.redraw(app, "grpAsessCont1");
    }
    
}

/**
 * 자립준비척도 등록화면 구성
 */
function getFctrRelm() {
    
    var dsSlfrlPrpare = app.lookup("dsSlfrlPrpareList"); //자립준비척도
    if (dsSlfrlPrpare.getRowCount() == 0) {
        var dsFctrRelm = app.lookup("dsFctrRelm");
        
        for (var idx = 0; idx < dsFctrRelm.getRowCount(); idx++) {
            app.lookup("dsSlfrlPrpareList").addRowData({
                "FCTR_RELM_SE_CD": dsFctrRelm.getValue(idx, "CMMNS_CD_VALUE"),
            });
        }
        
        if (ValueUtil.isNull(dsSlfrlPrpare.getValue(0, "EXMN_YMD"))) {
            dsSlfrlPrpare.setValue(0, "EXMN_YMD", sToday);
        }
        
        console.log(dsSlfrlPrpare.getRowCount());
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
 * 심리정서환경척도(TrlEmt)등록화면 구성
 */
function getTrlEmt() {
    
    var dsTrlEmtList = app.lookup("dsTrlEmtList"); //심리정서환경척도
    if (dsTrlEmtList.getRowCount() == 0) {
        dsTrlEmtList.addRow();
        util.Control.redraw(app, "grpTrlCont2");
    }
    
    util.Control.redraw(app, "grpTrlCont1");
        
}

/**
 * 자립지원(SprtPensn) 조회
 */
function getSprtPensn() {
    
    var dsSprtPensnList = app.lookup("dsSprtPensnList"); //자립지원수당
    if (dsSprtPensnList.getRowCount() > 0) {        
        var dmSprtPensnParam = app.lookup("dmSprtPensnParam");        
        dmSprtPensnParam.setValue("RCMDTN_INST_NO", dsSprtPensnList.getValue(0, "RCMDTN_INST_NO"));
        dmSprtPensnParam.setValue("RCMDTN_INST_NM", dsSprtPensnList.getValue(0, "RCMDTN_INST_NM"));
        dmSprtPensnParam.setValue("CTPV_SE_CD", dsSprtPensnList.getValue(0, "CTPV_SE_CD"));
        dmSprtPensnParam.setValue("SGG_CD", dsSprtPensnList.getValue(0, "SGG_CD"));
        dmSprtPensnParam.setValue("SGG_NM", dsSprtPensnList.getValue(0, "SGG_NM"));        
        
        app.lookup("grpSprtCont2").redraw();
    }
    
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

/*
 * 설문결과 - 사정도구
 */
function getSrvyResult() {
    
    var dmSearch = app.lookup("dmSearch");
    var dsQustnbKnd = app.lookup("dsQustnbKnd");
    var dsSrvyParam = app.lookup("dsSrvyParam");
    var grade = app.lookup("cmbGrade").value;
    var crisisScrenn = app.lookup("dsCrisisResultList").getValue(0, "CRISIS_SCRENN_SE_CD");
    
    dmSearch.setValue("CASE_MNG_NO", caseMngNo);
    dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);

    //설문템프번호 세팅    
    if (crisisScrenn == "1") { //초등학교 4학년 이하
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
        dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"));
    } else {
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE3"));
        dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE4"));
    }
    
    dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"));
    dsSrvyParam.setValue(3, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"));
    
    if (grade == "1") {
        dsSrvyParam.setValue(4, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE1"));
    } else {
        dsSrvyParam.setValue(4, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE2"));
    }
    
    util.Submit.send(app, "subList3", function(pbSuccess) {
        util.Control.redraw(app, "grpData");
    });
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
        util.Control.setEnable(app, false, ["btnCaseJgmt", "btnCrtron", "btnTrlEmt", "btnCrisisScrenn"]); //버튼제어
    } else if (msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnCaseJgmt", "btnCrtron", "btnTrlEmt", "btnCrisisScrenn"]); //버튼제어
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    doOnLoad(true);
    
}


function callList(poData1, poData2) {
    caseMngNo = poData1;
    caseMngOdrno = poData2;
    // util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO", poData1); // 사례관리번호
    // util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);
    doOnLoad(false); //조회
    //    doList();
    
    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    
    setDtlStts(msCrudType);
    
}
exports.callList = callList;

function chkVal() {
    
    //사례정보 항목 check
    if (!checkCaseInfo()) return false;
    
    //자립지원수당 항목 check
    if (!checkSprtPensn()) return false;
    
    //임대주택 check
    if (!checkRthousSprt()) return false;
    
    //사정도구 check
    if (!checkCaseJgmt()) return false;

    //위기스트리닝 dmCrisisScrennList -> dsCrisisScoreList
    setCrisisScore();
    
    return true;
}
exports.chkVal = chkVal;

/*
 * 사례정보 항목 check
 */
function checkCaseInfo() {
    
    if (!util.validate(app, "grpCaseInfo")) return false;
    
    return true;
}

/*
 * 자립지원수당 항목 check
 */
function checkSprtPensn() {
    
    var dsSprtPensnList = app.lookup("dsSprtPensnList");
    
    if (dsSprtPensnList.getRowCount() == 0) return true;
    
    var dmSprtPensnParam = app.lookup("dmSprtPensnParam");
    
//    if (ValueUtil.isNull(dmSprtPensnParam.getValue("RCMDTN_INST_NM"))) {
//        util.Msg.alert(app, "자립지원수당의 자립추천쉼터는 필수입니다.", null, function() {
//            util.Tab.setSelectedTabItemById(app, "tabContents", 4);
//            app.lookup("sipbSheltrNm").focus();
//        });
//        return false;
//    }
//        
//    var rdbLcgovSe = app.lookup("cmnCtpvCounty").rdbCtpvDiv;
//    if (rdbLcgovSe == "1") { //시도
//        if (ValueUtil.isNull(dmSprtPensnParam.getValue("CTPV_SE_CD"))) {
//            util.Msg.alert(app, "자립지원수당의 시도선택은 필수입니다.", null, function() {
//                util.Tab.setSelectedTabItemById(app, "tabContents", 4);
//                app.lookup("cmnCtpvCounty").setFocus();
//            });
//            return false;
//        }
//    }
    
//    if (rdbLcgovSe == "2") { //시군구
//        if (ValueUtil.isNull(dmSprtPensnParam.getValue("SGG_NM"))) {
//            util.Msg.alert(app, "자립지원수당의 시군구 선택은 필수입니다.", null, function() {
//                util.Tab.setSelectedTabItemById(app, "tabContents", 4);
//                app.lookup("cmnCtpvCounty").setFocus();
//            });
//            return false;
//        }
//    }
    
    // 그리드 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    for (var i = 0; i < dsSprtPensnList.getRowCount(); i++) {
        var cnt = i+1;
        var slfrlSptrPensn = dsSprtPensnList.getValue(i, "SLFRL_SPRT_PENSN_SE_CD");
        
        if (ValueUtil.isNull(dsSprtPensnList.getValue(i, "SALARY_AMT"))) {
            if (slfrlSptrPensn == "01" || slfrlSptrPensn == "02" || slfrlSptrPensn == "05") {
                util.Msg.alert(app, "자립지원수당의 " + cnt + "번째 행에서 급여액은  필수입니다.", null, function() {
                    util.Tab.setSelectedTabItemById(app, "tabContents", 5);
                });
                return false;
            }
        }
        
        if (ValueUtil.isNull(dsSprtPensnList.getValue(i, "SLFRL_SPRT_CS_SE_CD"))) {
            if (slfrlSptrPensn == "02" || slfrlSptrPensn == "03" || slfrlSptrPensn == "04") {
                util.Msg.alert(app, "자립지원수당의 " + cnt + "번째 행에서 구분사유는  필수입니다.", null, function() {
                    util.Tab.setSelectedTabItemById(app, "tabContents", 5);
                });
                return false;
            }
        }
        
        if (ValueUtil.isNull(dsSprtPensnList.getValue(i, "RCMDTN_INST_NO"))) {
            if (slfrlSptrPensn == "02" || slfrlSptrPensn == "03" || slfrlSptrPensn == "04") {
                util.Msg.alert(app, "자립지원수당의 " + cnt + "번째 행에서 추천쉼터는  필수입니다.", null, function() {
                    util.Tab.setSelectedTabItemById(app, "tabContents", 5);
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
            if (ctrtMdstrm > ctrlEndYmd) {
                util.Msg.alert(app, "임대주택지원의" + i+1 + "번째 데이터에서 계약중도종료일자는 계약종료일자보다 클 수 없습니다.", null, function() {
                    util.Tab.setSelectedTabItemById(app, "tabContents", 5);
                });
                return false;
            }
        }
    }
    
    return true;
    
}

/*
 * 사정도구 check
 */
function checkCaseJgmt() {
    
    var dsCaseJgmt = app.lookup("dsCaseJgmtList");
    
//    if (dsCaseJgmt.getRowCount() == 0) return true;

    //사정도구가 입력시만 체크
    if (ValueUtil.isNull(dsCaseJgmt.getValue(9, "SLFRL_PRPARE_EVL_SCORE"))) return true;

    //사정도구가 입력시만 체크

    if (ValueUtil.isNull(dsCaseJgmt.getValue(10, "RISK_LEVEL_SE_CD"))) {
        util.Msg.alert(app, "자립준비사정도구의 자살문제는 필수 입력입니다.", null, function() {
            util.Tab.setSelectedTabItemById(app, "tabContents", 1);
            app.lookup("rdbRiskLevel10").focus();
        });
        
        return false;
    }

    if (ValueUtil.isNull(dsCaseJgmt.getValue(11, "RISK_LEVEL_SE_CD"))) {
        util.Msg.alert(app, "자립준비사정도구의 도박중독은 필수 입력입니다.", null, function() {
            util.Tab.setSelectedTabItemById(app, "tabContents", 1);
            app.lookup("rdbRiskLevel11").focus();
        });
        
        return false;
    }

    if (ValueUtil.isNull(dsCaseJgmt.getValue(12, "RISK_LEVEL_SE_CD"))) {
        util.Msg.alert(app, "자립준비사정도구의 약물중독은 필수 입력입니다.", null, function() {
            util.Tab.setSelectedTabItemById(app, "tabContents", 1);
            app.lookup("rdbRiskLevel12").focus();
        });
        
        return false;
    }

    if (ValueUtil.isNull(dsCaseJgmt.getValue(13, "CNVRSN_SCORE"))) {
        util.Msg.alert(app, "자립준비사정도구의 전문가 평가는 필수 입력입니다.", null, function() {
            util.Tab.setSelectedTabItemById(app, "tabContents", 1);
            app.lookup("ipbCnvrsnScore13").focus();
        });
        
        return false;
    }

    if (ValueUtil.isNull(dsCaseJgmt.getValue(14, "JGMT_RESULT_SE_CD"))) {
        util.Msg.alert(app, "자립준비사정도구의 종합판정은 필수 입력입니다.", null, function() {
            util.Tab.setSelectedTabItemById(app, "tabContents", 1);
            app.lookup("rdbJgmtResult14").focus();
        });
        return false;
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
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdbLcgovSeItemClick( /* cpr.events.CItemEvent */ e) {
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdbLcgovSe = e.control;
    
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
function onSipbLcgovSeSearch( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipbLcgovSe = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/SiGunGu", "시군구 팝업", 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            var dmSprtPensnParam = app.lookup("dmSprtPensnParam");
            dmSprtPensnParam.setValue("SGG_CD", voReturnVal.getValue("SGG_CD")); //시군구코드
            var ctpvSggNm = voReturnVal.getValue("CTPV_NM") + " " + voReturnVal.getValue("SGG_NM"); //시도 시군구명
            
            dmSprtPensnParam.setValue("SGG_NM", ctpvSggNm); //시도 시군구명
            util.Control.redraw(app, "grpData");
            
        }
    }, {
        "orgCode": ""
    });
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipbRentPstAddrSearch( /* cpr.events.CUIEvent */ e) {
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
            
            dsRthousSprtList.setValue(rowIndex, "RENT_PST_ADDR", returnValue.getValue("ROAD_ADDR")); //주소
            dsRthousSprtList.setValue(rowIndex, "RENT_ADDR", returnValue.getValue("DETAIL_ADDR")); //상세주소
            
            util.Control.redraw(app, "grpData");
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSprtPensnSelectionChange( /* cpr.events.CSelectionEvent */ e) {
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
 * "등록" 버튼(btnCrtron)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCrtronClick(e) {
    var btnCrtron = e.control;
    
    var dsSrvyCrtron = app.lookup("dsSrvyCrtron");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = ""; //설문지관리번호
    
    if (dsSrvyCrtron.getRowCount() > 0) {
        qustnbMngNo = dsSrvyCrtron.getValue(0, "QUSTNB_MNG_NO");
    }
    
    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(2, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO": qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyCrtron,
        "QUSTNB_TMPT_NM": "자립준비도 척도",
        "QUSTNB_NM": "자립준비척도",
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", "자립준비도 척도", 1200, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            if (voReturnVal.rtnType == "Save") {

                var scoreSum01 = ValueUtil.fixNumber(0); //1.자립의지
                var scoreSum02 = ValueUtil.fixNumber(0); //2.주거관리
                var scoreSum03 = ValueUtil.fixNumber(0); //3.일상생활기술
                var scoreSum04 = ValueUtil.fixNumber(0); //4.음식관리
                var scoreSum05 = ValueUtil.fixNumber(0); //5.직업준비
                var scoreSum06 = ValueUtil.fixNumber(0); //6.직장적응
                var scoreSum07 = ValueUtil.fixNumber(0); //7.경제관리
                var scoreSum08 = ValueUtil.fixNumber(0); //8.사회기술
                var scoreSum09 = ValueUtil.fixNumber(0); //9.자원활용
                var scoreSum10 = ValueUtil.fixNumber(0); //10.건강관리
                var scoreSum11 = ValueUtil.fixNumber(0); //11.성보호
                var scoreSum12 = ValueUtil.fixNumber(0); //12.합산
                var scoreAvg01 = ValueUtil.fixNumber(0); //1.자립의지
                var scoreAvg02 = ValueUtil.fixNumber(0); //2.주거관리
                var scoreAvg03 = ValueUtil.fixNumber(0); //3.일상생활기술
                var scoreAvg04 = ValueUtil.fixNumber(0); //4.음식관리
                var scoreAvg05 = ValueUtil.fixNumber(0); //5.직업준비
                var scoreAvg06 = ValueUtil.fixNumber(0); //6.직장적응
                var scoreAvg07 = ValueUtil.fixNumber(0); //7.경제관리
                var scoreAvg08 = ValueUtil.fixNumber(0); //8.사회기술
                var scoreAvg09 = ValueUtil.fixNumber(0); //9.자원활용
                var scoreAvg10 = ValueUtil.fixNumber(0); //10.건강관리
                var scoreAvg11 = ValueUtil.fixNumber(0); //11.성보호
                var scoreAvg12 = ValueUtil.fixNumber(0); //12.합산
                var scoreCnv01 = ValueUtil.fixNumber(0); //1.자립의지
                var scoreCnv02 = ValueUtil.fixNumber(0); //2.주거관리
                var scoreCnv03 = ValueUtil.fixNumber(0); //3.일상생활기술
                var scoreCnv04 = ValueUtil.fixNumber(0); //4.음식관리
                var scoreCnv05 = ValueUtil.fixNumber(0); //5.직업준비
                var scoreCnv06 = ValueUtil.fixNumber(0); //6.직장적응
                var scoreCnv07 = ValueUtil.fixNumber(0); //7.경제관리
                var scoreCnv08 = ValueUtil.fixNumber(0); //8.사회기술
                var scoreCnv09 = ValueUtil.fixNumber(0); //9.자원활용
                var scoreCnv10 = ValueUtil.fixNumber(0); //10.건강관리
                var scoreCnv11 = ValueUtil.fixNumber(0); //11.성보호
                var scoreCnv12 = ValueUtil.fixNumber(0); //12.합산
                
                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {
                    
                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    
                    if (i < 4) { //1.자립의지 - 4
                        scoreSum01 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 4 && i < 8) { //2.주거관리 -4
                        scoreSum02 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 8 && i < 13) { //3.직업역량 -5
                        scoreSum03 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 13 && i < 16) { //4.음식관리 -3
                        scoreSum04 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 16 && i < 21) { //5.직업준비 -5 
                        scoreSum05 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 21 && i < 24) { //6.직장적응-3
                        scoreSum06 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 24 && i < 28) { //7.경제관리-4
                        scoreSum07 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 28 && i < 33) { //8.사회기술-5
                        scoreSum08 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 33 && i < 37) { //9.자원활용-4
                        scoreSum09 += ValueUtil.fixNumber(rspnsValue);
                    }

                    if (i >= 37 && i < 40) { //10.건강관리-3
                        scoreSum10 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 40 && i < 43) { //11.성보호-3
                        scoreSum11 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    scoreSum12 += ValueUtil.fixNumber(rspnsValue);
                    
                }

//                scoreAvg01 = Math.round(scoreSum01/4 * 100) / 100 ; //1.자립의지-4
                scoreAvg01 = (scoreSum01/4).toFixed(2); //1.자립의지-4
                scoreAvg02 = (scoreSum02/4).toFixed(2); //2.주거관리-4
                scoreAvg03 = (scoreSum03/5).toFixed(2); //3.일상생활기술-5
                scoreAvg04 = (scoreSum04/3).toFixed(2); //4.음식관리-3
                scoreAvg05 = (scoreSum05/5).toFixed(2); //5.직업준비-5
                scoreAvg06 = (scoreSum06/3).toFixed(2); //6.직장적응-3
                scoreAvg07 = (scoreSum07/4).toFixed(2); //7.경제관리-4
                scoreAvg08 = (scoreSum08/5).toFixed(2); //8.사회기술-5
                scoreAvg09 = (scoreSum09/4).toFixed(2); //9.자원활용-4
                scoreAvg10 = (scoreSum10/3).toFixed(2); //10.건강관리-3
                scoreAvg11 = (scoreSum11/3).toFixed(2); //11.성보호-3
                scoreAvg12 = (scoreSum12/43).toFixed(2); //12.합산-43

                scoreCnv01 = (scoreAvg01*25).toFixed(2); //1.자립의지-4
                scoreCnv02 = (scoreAvg02*25).toFixed(2); //2.주거관리-4
                scoreCnv03 = (scoreAvg03*25).toFixed(2); //3.일상생활기술-5
                scoreCnv04 = (scoreAvg04*25).toFixed(2); //4.음식관리-3
                scoreCnv05 = (scoreAvg05*25).toFixed(2); //5.직업준비-5

                scoreCnv06 = (scoreAvg06*25).toFixed(2); //6.직장적응-3
                scoreCnv07 = (scoreAvg07*25).toFixed(2); //7.경제관리-4
                scoreCnv08 = (scoreAvg08*25).toFixed(2); //8.사회기술-5
                scoreCnv09 = (scoreAvg09*25).toFixed(2); //9.자원활용-4
                scoreCnv10 = (scoreAvg10*25).toFixed(2); //10.건강관리-3

                scoreCnv11 = (scoreAvg11*25).toFixed(2); //11.성보호-3
                scoreCnv12 = (scoreAvg12*25).toFixed(2); //12.합산-43
                
                var dsSlfrlPrpare = app.lookup("dsSlfrlPrpareList");
                dsSlfrlPrpare.setValue(0, "FCTR_RELM_AVRG_SCORE", scoreAvg01);
                dsSlfrlPrpare.setValue(0, "FCTR_RELM_CNVRSN_SCORE", scoreCnv01);

                dsSlfrlPrpare.setValue(1, "FCTR_RELM_AVRG_SCORE", scoreAvg02);
                dsSlfrlPrpare.setValue(1, "FCTR_RELM_CNVRSN_SCORE", scoreCnv02);

                dsSlfrlPrpare.setValue(2, "FCTR_RELM_AVRG_SCORE", scoreAvg03);
                dsSlfrlPrpare.setValue(2, "FCTR_RELM_CNVRSN_SCORE", scoreCnv03);

                dsSlfrlPrpare.setValue(3, "FCTR_RELM_AVRG_SCORE", scoreAvg04);
                dsSlfrlPrpare.setValue(3, "FCTR_RELM_CNVRSN_SCORE", scoreCnv04);

                dsSlfrlPrpare.setValue(4, "FCTR_RELM_AVRG_SCORE", scoreAvg05);
                dsSlfrlPrpare.setValue(4, "FCTR_RELM_CNVRSN_SCORE", scoreCnv05);

                dsSlfrlPrpare.setValue(5, "FCTR_RELM_AVRG_SCORE", scoreAvg06);
                dsSlfrlPrpare.setValue(5, "FCTR_RELM_CNVRSN_SCORE", scoreCnv06);

                dsSlfrlPrpare.setValue(6, "FCTR_RELM_AVRG_SCORE", scoreAvg07);
                dsSlfrlPrpare.setValue(6, "FCTR_RELM_CNVRSN_SCORE", scoreCnv07);

                dsSlfrlPrpare.setValue(7, "FCTR_RELM_AVRG_SCORE", scoreAvg08);
                dsSlfrlPrpare.setValue(7, "FCTR_RELM_CNVRSN_SCORE", scoreCnv08);

                dsSlfrlPrpare.setValue(8, "FCTR_RELM_AVRG_SCORE", scoreAvg09);
                dsSlfrlPrpare.setValue(8, "FCTR_RELM_CNVRSN_SCORE", scoreCnv09);

                dsSlfrlPrpare.setValue(9, "FCTR_RELM_AVRG_SCORE", scoreAvg10);
                dsSlfrlPrpare.setValue(9, "FCTR_RELM_CNVRSN_SCORE", scoreCnv10);

                dsSlfrlPrpare.setValue(10, "FCTR_RELM_AVRG_SCORE", scoreAvg11);
                dsSlfrlPrpare.setValue(10, "FCTR_RELM_CNVRSN_SCORE", scoreCnv11);

                dsSlfrlPrpare.setValue(11, "FCTR_RELM_AVRG_SCORE", scoreAvg12);
                dsSlfrlPrpare.setValue(11, "FCTR_RELM_CNVRSN_SCORE", scoreCnv12);

                //위험요인 설문
                app.lookup("dsSrvyCrtron").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmCrtron").build(voReturnVal.ds2.getRowDataRanged());
                
                app.lookup("grpAsessCont3").redraw();
            }
        }
        
    }, initValue);
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e) {
    var grdList = e.control;
    
    var rowData = app.lookup("grdList").getSelectedRow().getRowData();
    
    if (ValueUtil.isNull(rowData["SLFRL_SPRT_PENSN_SE_CD"])) {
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
function onRdbRiskLevel10SelectionChange(e) {
    var rdbRiskLevel10 = e.control;
    
    if (rdbRiskLevel10.value == "1") {
        app.lookup("cmbRiskLevel10").value = "Y";
    } else if (rdbRiskLevel10.value == "2") {
        app.lookup("cmbRiskLevel10").value = "N";
    } else {
        app.lookup("cmbRiskLevel10").value = "";
    }
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbRiskLevel11SelectionChange(e) {
    var rdbRiskLevel11 = e.control;
    
    if (rdbRiskLevel11.value == "1") {
        app.lookup("cmbRiskLevel11").value = "Y";
    } else if (rdbRiskLevel11.value == "2") {
        app.lookup("cmbRiskLevel11").value = "N";
    } else {
        app.lookup("cmbRiskLevel11").value = "";
    }
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbRiskLevel12SelectionChange(e) {
    var rdbRiskLevel12 = e.control;
    
    if (rdbRiskLevel12.value == "1") {
        app.lookup("cmbRiskLevel12").value = "Y";
    } else if (rdbRiskLevel12.value == "2") {
        app.lookup("cmbRiskLevel12").value = "N";
    } else {
        app.lookup("cmbRiskLevel12").value = "";
    }
    
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpbCnvrsnScore13ValueChange(e) {
    var ipbCnvrsnScore13 = e.control;
    
    if (ipbCnvrsnScore13.value > 20) {
        util.Msg.alert(app, "20 이하의 숫자를 입력하세요.");
        ipbCnvrsnScore13.value = "";
        return true;
    }
    
    if (!ValueUtil.isNull(ipbCnvrsnScore13.value)) {
        
        if (ipbCnvrsnScore13.value < 8) {
            app.lookup("rdbExpertStblt13").value = "1";
        } else if (ipbCnvrsnScore13.value >= 8 && ipbCnvrsnScore13.value < 14) {
            app.lookup("rdbExpertStblt13").value = "2";
        } else if (ipbCnvrsnScore13.value >= 14 && ipbCnvrsnScore13.value < 21) {
            app.lookup("rdbExpertStblt13").value = "3";
        } else {
            app.lookup("rdbExpertStblt13").value = "";
        }
        
        var dsCaseJgmt = app.lookup("dsCaseJgmtList");
        var cnvrsnScore9 = ValueUtil.fixNumber(dsCaseJgmt.getValue(9, "CNVRSN_SCORE"));
        var cnvrsnScore13 = ValueUtil.fixNumber(ipbCnvrsnScore13.value);
        var cnvrsnScore14 = cnvrsnScore9 + cnvrsnScore13;
        dsCaseJgmt.setValue(14, "CNVRSN_SCORE", cnvrsnScore14);
        
        util.Control.redraw(app, "grpData");
    }
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipbSheltrNmClick(e){
    var sipbSheltrNm = e.control;
    
    var initValue = {
        LINK_UNT_TASKWK_SE_CD: "U04"
    };
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관 검색 팝업", 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            var dmSprtPensnParam = app.lookup("dmSprtPensnParam");
            dmSprtPensnParam.setValue("RCMDTN_INST_NO", voReturnVal.getValue("INST_NO")); //기관번호
            dmSprtPensnParam.setValue("RCMDTN_INST_NM", voReturnVal.getValue("INST_NM")); //기관명
            
            util.Control.redraw(app, "grpData");
        }
        
    }, initValue);
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgRqstCsCnSelectionChange(e){
    var cbgRqstCsCn = e.control;
    
    if (!ValueUtil.isNull(cbgRqstCsCn.value)) {
        if (cbgRqstCsCn.value.indexOf("99") != -1) {
            util.Control.setVisible(app, true, "ipbRqstCsEtcCn");
        } else {
            util.Control.setVisible(app, false, "ipbRqstCsEtcCn");
            app.lookup("ipbRqstCsEtcCn").value = "";
        }
    } else {
            util.Control.setVisible(app, false, "ipbRqstCsEtcCn");
            app.lookup("ipbRqstCsEtcCn").value = "";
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
        qustnbTempMngNo = dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE1");
    } else {
        qustnbTempMngNo = dsQustnbKnd.getValue(3, "ADDTNG_MNG_VALUE2");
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
                        dsTrlEmtList.setValue(0, "SUCDE_SLFIJR_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "SUCDE_SLFIJR_RESULT_NM", standardGroups);
                    }
                    if(fridaEnvrn >= 7){ // 8.또래환경
                        dsTrlEmtList.setValue(0, "FRIDA_ENVRN_RESULT_NM", riskGroups);
                    } else {
                        dsTrlEmtList.setValue(0, "FRIDA_ENVRN_RESULT_NM", standardGroups);
                    }
                }
                
                util.Control.redraw(app, "grp9");
                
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
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb2Search(e){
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
        "LINK_UNT_TASKWK_SE_CD" : "U04"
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
                
                grdList.getRow(cnt).setValue("CTPV_SE_CD"           , voReturnVal[i]["CTPV_CD"]);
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
function onCmb5SelectionChange(e){
    var cmb5 = e.control;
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
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCrisisScrennSelectionChange(e){
    var cmbCrisisScrenn = e.control;

    setGrpCrisisScrenn(cmbCrisisScrenn.value);
    
    app.lookup("dmCrisisScrennList").clear();
//    app.lookup("dsList2").clearData();
    app.lookup("dsSrvyRisk").clear();
    app.lookup("dsSrvyRelmRisk").clear();
    app.lookup("dsSrvyCrisis").clear();
    app.lookup("dsSrvyRelmCrisis").clear();

    var dsCrisisResultList = app.lookup("dsCrisisResultList");
    dsCrisisResultList.setValue(0, "RISK_FCTR_SUM_SCORE", "");
    dsCrisisResultList.setValue(0, "RISK_FCTR_DGREE_SE_CD", "");    
    dsCrisisResultList.setValue(0, "CRISIS_PROBM_SUM_SCORE", "");    
    dsCrisisResultList.setValue(0, "CRISIS_PROBM_DGREE_SE_CD", "");    
    dsCrisisResultList.setValue(0, "GNRLZ_CRISIS_DGREE_SE_CD", ""); 

    util.Control.redraw(app, "grpCaseInfo1");
    
}

/*
 * "등록" 버튼(btnCaseJgmt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCaseJgmtClick(e){
    var btnCaseJgmt = e.control;
    var dsSrvyAsess = app.lookup("dsSrvyAsess");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = ""; //설문지관리번호
    
    if (dsSrvyAsess.getRowCount() > 0) {
        qustnbMngNo = dsSrvyAsess.getValue(0, "QUSTNB_MNG_NO");
    }
    
    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"),
        "QUSTNB_MNG_NO": qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyAsess,
        "QUSTNB_TMPT_NM": "자립준비 사정도구",
        "QUSTNB_NM": "자립준비사정도구",
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", "자립준비 사정도구", 940, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            if (voReturnVal.rtnType == "Save") {
                var scoreSum0 = ValueUtil.fixNumber(0); //1.자립의지
                var scoreSum1 = ValueUtil.fixNumber(0); //2.주거관리
                var scoreSum2 = ValueUtil.fixNumber(0); //3.직업역량
                var scoreSum3 = ValueUtil.fixNumber(0); //4.경제관리
                var scoreSum4 = ValueUtil.fixNumber(0); //5.자기보호
                var scoreSum5 = ValueUtil.fixNumber(0); //6.학업관리
                var scoreSum6 = ValueUtil.fixNumber(0); //7.자원활용
                var scoreSum7 = ValueUtil.fixNumber(0); //8.일상생활관리
                var scoreSum8 = ValueUtil.fixNumber(0); //9.사회적기술
                var scoreSum9 = ValueUtil.fixNumber(0); //전체
                var scoreAvg0 = ValueUtil.fixNumber(0); //1.자립의지
                var scoreAvg1 = ValueUtil.fixNumber(0); //2.주거관리
                var scoreAvg2 = ValueUtil.fixNumber(0); //3.직업역량
                var scoreAvg3 = ValueUtil.fixNumber(0); //4.경제관리
                var scoreAvg4 = ValueUtil.fixNumber(0); //5.자기보호
                var scoreAvg5 = ValueUtil.fixNumber(0); //6.학업관리
                var scoreAvg6 = ValueUtil.fixNumber(0); //7.자원활용
                var scoreAvg7 = ValueUtil.fixNumber(0); //8.일상생활관리
                var scoreAvg8 = ValueUtil.fixNumber(0); //9.사회적기술
                var scoreAvg9 = ValueUtil.fixNumber(0); //전체
                
                for (var i = 0; i < voReturnVal.dsList.getRowCount(); i++) {
                    
                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    
                    if (i < 3) { //1.자립의지 
                        scoreSum0 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 3 && i < 7) { //2.주거관리
                        scoreSum1 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 7 && i < 12) { //3.직업역량
                        scoreSum2 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 12 && i < 15) { //4.경제관리
                        scoreSum3 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 15 && i < 18) { //5.자기보호
                        scoreSum4 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 18 && i < 20) { //6.학업관리
                        scoreSum5 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 20 && i < 22) { //7.자원활용
                        scoreSum6 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 22 && i < 25) { //8.일상생활관리
                        scoreSum7 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    if (i >= 25 && i < 30) { //9.사회적기술
                        scoreSum8 += ValueUtil.fixNumber(rspnsValue);
                    }
                    
                    scoreSum9 += ValueUtil.fixNumber(rspnsValue);
                    
                }
                
//                scoreAvg0 = (scoreSum0 / 3).toFixed(1); //1.자립의지
//                scoreAvg1 = (scoreSum1 / 4).toFixed(1); //2.주거관리
//                scoreAvg2 = (scoreSum2 / 5).toFixed(1); //3.직업역량
//                scoreAvg3 = (scoreSum3 / 3).toFixed(1); //4.경제관리
//                scoreAvg4 = (scoreSum4 / 3).toFixed(1); //5.자기보호
//                
//                scoreAvg5 = (scoreSum5 / 2).toFixed(1); //6.학업관리
//                scoreAvg6 = (scoreSum6 / 2).toFixed(1); //7.자원활용
//                scoreAvg7 = (scoreSum7 / 3).toFixed(1); //8.일상생활관리
//                scoreAvg8 = (scoreSum8 / 5).toFixed(1); //9.사회적기술
//                scoreAvg9 = (scoreSum9 / 30).toFixed(1); //전체

                scoreAvg0 = (scoreSum0 / 3).toPrecision(1); //1.자립의지
                scoreAvg1 = (scoreSum1 / 4).toPrecision(1); //2.주거관리
                scoreAvg2 = (scoreSum2 / 5).toPrecision(1); //3.직업역량
                scoreAvg3 = (scoreSum3 / 3).toPrecision(1); //4.경제관리
                scoreAvg4 = (scoreSum4 / 3).toPrecision(1); //5.자기보호
                
                scoreAvg5 = (scoreSum5 / 2).toPrecision(1); //6.학업관리
                scoreAvg6 = (scoreSum6 / 2).toPrecision(1); //7.자원활용
                scoreAvg7 = (scoreSum7 / 3).toPrecision(1); //8.일상생활관리
                scoreAvg8 = (scoreSum8 / 5).toPrecision(1); //9.사회적기술
                scoreAvg9 = (scoreSum9 / 30).toPrecision(1); //전체
                
                var dsCaseJgmt = app.lookup("dsCaseJgmtList");
                dsCaseJgmt.setValue(0, "SLFRL_PRPARE_EVL_SCORE", scoreAvg0); //1.자립의지
                dsCaseJgmt.setValue(1, "SLFRL_PRPARE_EVL_SCORE", scoreAvg1); //2.주거관리
                dsCaseJgmt.setValue(2, "SLFRL_PRPARE_EVL_SCORE", scoreAvg2); //3.직업역량
                dsCaseJgmt.setValue(3, "SLFRL_PRPARE_EVL_SCORE", scoreAvg3); //4.경제관리
                dsCaseJgmt.setValue(4, "SLFRL_PRPARE_EVL_SCORE", scoreAvg4); //5.자기보호
                
                dsCaseJgmt.setValue(5, "SLFRL_PRPARE_EVL_SCORE", scoreAvg5); //6.학업관리
                dsCaseJgmt.setValue(6, "SLFRL_PRPARE_EVL_SCORE", scoreAvg6); //7.자원활용
                dsCaseJgmt.setValue(7, "SLFRL_PRPARE_EVL_SCORE", scoreAvg7); //8.일상생활관리
                dsCaseJgmt.setValue(8, "SLFRL_PRPARE_EVL_SCORE", scoreAvg8); //9.사회적기술
                dsCaseJgmt.setValue(9, "SLFRL_PRPARE_EVL_SCORE", scoreAvg9); //전체
                
                var wghtvaValue0 = ValueUtil.fixNumber(dsCaseJgmt.getValue(0, "WGHTVA_VALUE")); //1.자립의지
                var wghtvaValue1 = ValueUtil.fixNumber(dsCaseJgmt.getValue(1, "WGHTVA_VALUE")); //2.주거관리
                var wghtvaValue2 = ValueUtil.fixNumber(dsCaseJgmt.getValue(2, "WGHTVA_VALUE")); //3.직업역량
                var wghtvaValue3 = ValueUtil.fixNumber(dsCaseJgmt.getValue(3, "WGHTVA_VALUE")); //4.경제관리
                var wghtvaValue4 = ValueUtil.fixNumber(dsCaseJgmt.getValue(4, "WGHTVA_VALUE")); //5.자기보호
                
                var wghtvaValue5 = ValueUtil.fixNumber(dsCaseJgmt.getValue(5, "WGHTVA_VALUE")); //6.학업관리
                var wghtvaValue6 = ValueUtil.fixNumber(dsCaseJgmt.getValue(6, "WGHTVA_VALUE")); //7.자원활용
                var wghtvaValue7 = ValueUtil.fixNumber(dsCaseJgmt.getValue(7, "WGHTVA_VALUE")); //8.일상생활관리
                var wghtvaValue8 = ValueUtil.fixNumber(dsCaseJgmt.getValue(8, "WGHTVA_VALUE")); //9.사회적기술
                var wghtvaValue9 = ValueUtil.fixNumber(dsCaseJgmt.getValue(9, "WGHTVA_VALUE")); //10.전체
                
                dsCaseJgmt.setValue(0, "CNVRSN_SCORE", scoreAvg0 * wghtvaValue0);
                dsCaseJgmt.setValue(1, "CNVRSN_SCORE", scoreAvg1 * wghtvaValue1);
                dsCaseJgmt.setValue(2, "CNVRSN_SCORE", scoreAvg2 * wghtvaValue2);
                dsCaseJgmt.setValue(3, "CNVRSN_SCORE", scoreAvg3 * wghtvaValue3);
                dsCaseJgmt.setValue(4, "CNVRSN_SCORE", scoreAvg4 * wghtvaValue4);
                
                dsCaseJgmt.setValue(5, "CNVRSN_SCORE", scoreAvg5 * wghtvaValue5);
                dsCaseJgmt.setValue(6, "CNVRSN_SCORE", scoreAvg6 * wghtvaValue6);
                dsCaseJgmt.setValue(7, "CNVRSN_SCORE", scoreAvg7 * wghtvaValue7);
                dsCaseJgmt.setValue(8, "CNVRSN_SCORE", scoreAvg8 * wghtvaValue8);
                dsCaseJgmt.setValue(9, "CNVRSN_SCORE", scoreAvg9 * wghtvaValue9);
                
                util.Control.redraw(app, "grpData");
                //위험요인 설문
                app.lookup("dsSrvyAsess").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmAsess").build(voReturnVal.ds2.getRowDataRanged());
            }
            
            
        }
        
    }, initValue);
    
}
