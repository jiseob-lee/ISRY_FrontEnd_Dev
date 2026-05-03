/************************************************
 * @파일명 : pubms.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 4. 12. 오전 10:51:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var caseMngNo = "";
var caseMngOdrno = "";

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
            getCrisisScrenn(); //위기스크리닝
            getTrlEmt(); //심리검사환경척도(사정도구)

            getSrvyResult(); //설문지 가져오기 - 사정도구, 척도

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
        //dsList.addRow();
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
        //dsCrisisResultList.setValue(0, "CRISIS_SCRENN_SE_CD", getGrade());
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
    }
    
    util.Control.redraw(app, "grp9");
    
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
    
    if (grade == "1") {
        dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"));
    } else {
        dsSrvyParam.setValue(2, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE2"));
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
        util.Control.setEnable(app, false, ["btnTrlEmt", "btnCrisisScrenn"]); //버튼제어
    } else if (msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnTrlEmt", "btnCrisisScrenn"]); //버튼제어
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
    
    doOnLoad(true);

}


function callList(poData1, poData2){
    caseMngNo    = poData1;
    caseMngOdrno = poData2;
//    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO"   , poData1); //사례관리번호
//    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수

    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO"   , poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);
    
    doOnLoad(false); //조회
    //doList();

    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    
    setDtlStts(msCrudType);
}
exports.callList = callList;

function chkVal(){
    
        //사례정보 항목 check
    if (!checkCaseInfo()) return false;
    
    //위기스트리닝 dmCrisisScrennList -> dsCrisisScoreList
    setCrisisScore();
    
    return true;
}
exports.chkVal = chkVal;

/*
 * 사례정보 항목 check
 */
function checkCaseInfo() {
    
    var dsList = app.lookup("dsList");
    
    if (dsList.getRowCount() == 0) {
        util.Msg.alert(app, "보호처분정보는 필수 입력입니다.");
        return false;
    }
    
    if (!util.validate(app, "grdList")) return false;
    
    var dsList = app.lookup("dsList");
    for (var i = 0; i < dsList.getRowCount(); i++ ) {
            
        if (dsList.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_SE_CD") == "04" &&
            ValueUtil.isNull(dsList.getValue(i, "XTND_APLY_COURT_SE_CD"))) {
            util.Msg.alert(app, "연장법원신청을 등록해 주세요.");
            return false;
        }

        if (dsList.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_SE_CD") == "99" &&
            ValueUtil.isNull(dsList.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_ETC_CN"))) {
            util.Msg.alert(app, "연장신청자 기타(텍스트) 등록해 주세요.");
            return false;
        }

        if (!ValueUtil.isNull(dsList.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_SE_CD")) &&
            ValueUtil.isNull(dsList.getValue(i, "PRTCTN_DSPS_XTND_CS_SE_CD"))) {
            util.Msg.alert(app, "연장사유를 등록해 주세요.");
            return false;
        }

        if (dsList.getValue(i, "PRTCTN_DSPS_XTND_CS_SE_CD") == "99" &&
            ValueUtil.isNull(dsList.getValue(i, "PRTCTN_DSPS_XTND_CS_ETC_CN"))) {
            util.Msg.alert(app, "연장사유 기타(텍스트)를 등록해 주세요.");
            return false;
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

//function onCmbCrmnlTypeSelectionChange(/* cpr.events.CSelectionEvent */ e){
//    /** 
//     * @type cpr.controls.ComboBox
//     */
//    var cmbCrmnlType = app.lookup("cmbCrmnlType");
//    var crmnType = cmbCrmnlType.value;
//    
//    if(!ValueUtil.isNull(crmnType) && crmnType.indexOf("99") == -1){
//        app.lookup("grpCrmnlType").getLayout().setColumnVisible(1, false);       
//        app.lookup("ipbCrmnlType").value = "";
//    } else {
//        app.lookup("grpCrmnlType").getLayout().setColumnVisible(1, true);       
//    }
//}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(e){
    var comGridBtn = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    util.DataSet.setValue(app, "dsList", vnRowIdx, "NEW_XTND_SE_CD", "1");
    util.DataSet.setValue(app, "dsList", vnRowIdx, "PRTCTN_DSPS_CN", "01");
    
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
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e){
    var cmb5 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    if (cmb5.value != "04") {
        util.Grid.setCellValue(app, "grdList", "XTND_APLY_COURT_SE_CD", "", vnRowIdx); //연장신청법원 clear
    }

    if (cmb5.value != "99") {
        util.Grid.setCellValue(app, "grdList", "PRTCTN_DSPS_XTND_APLCNT_ETC_CN", "", vnRowIdx); //연장신청자 기타(텍스트)
    }

        
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb7SelectionChange(e){
    var cmb7 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    if (cmb7.value != "99") {
        util.Grid.setCellValue(app, "grdList", "PRTCTN_DSPS_XTND_CS_ETC_CN", "", vnRowIdx); //연장신청자 기타(텍스트)
    }
    
}
