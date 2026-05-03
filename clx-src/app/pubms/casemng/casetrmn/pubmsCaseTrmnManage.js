/************************************************
 * @파일명 : Untitled.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 4. 18. 오후 5:08:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.6.28, Kim MyeongHee] 디자인 수정
 * ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var caseMngNo = "";
var caseMngOdrno = "";
var sUserNm = util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo = util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo = util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sInstNm = util.Auth.getUserInfo(app, "INST_NM");   //기관명
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//오늘날짜 설정
var sFormat      = app.getAppProperty("format");
var sTodayDate   = moment().format(sFormat);
var sToday       = sTodayDate.substring(0,4)+sTodayDate.substring(5,7)+sTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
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
            
            setDisplay(); //탭 show/hide
            getCaseInfo(); //사례상세
            getFctrRelm(); //자립준비척도
            
            getSrvyResult();   

            //util.Control.setEnable(app, true, ["grpTrmn3"]);//버튼제어

            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 탭 show/hide
 */
function setDisplay() {
    
    if (untTaskwk == "U04") { //쉼터
        util.Tab.setVisibleTabItem(app, "tabContents", 2, false);
    } else {
        util.Tab.setVisibleTabItem(app, "tabContents", 2, true);
    }
}

/**
 * 사례상세(CaseInfo) 조회
 */
function getCaseInfo() {
    var dsList = app.lookup("dsList"); //사례정보
    
    if (dsList.getRowCount() == 0) {
        dsList.addRow();
        util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO", caseMngNo); // 사례관리번호
        util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", caseMngOdrno); //사례관리차수
    } else {
        // 퇴소후 거주현황  selection-change                    
        util.Control.dispatchEvent(app, "cmbPstrtrResdn1", "selection-change");
        // 퇴소후 학업현황   item-click                    
        util.Control.dispatchEvent(app, "rdbPstrtrSchulw", "item-click");
        // 퇴소후 자립현황   item-click                    
        util.Control.dispatchEvent(app, "rdbPstrtrSlfrl", "item-click");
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
                "CASE_MNG_NO": caseMngNo,
                "CASE_MNG_ODRNO": caseMngOdrno,
            });
        }
        
        if (ValueUtil.isNull(dsSlfrlPrpare.getValue(0, "EXMN_YMD"))) {
            dsSlfrlPrpare.setValue(0, "EXMN_YMD", sToday);
        }
        
        console.log(dsSlfrlPrpare.getRowCount());
    }
}

/*
 * 설문결과 - 만족도(쉼터, 자립지원관)
 */
function getSrvyResult(){

    var dmSearch = app.lookup("dmSearch");
    var dsQustnbKnd = app.lookup("dsQustnbKnd");
    var dsSrvyParam = app.lookup("dsSrvyParam");
    
    dmSearch.setValue("CASE_MNG_NO", caseMngNo);
    dmSearch.setValue("CASE_MNG_ODRNO", caseMngOdrno);
    
    if (untTaskwk == "U04") { //쉼터
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1"));
    } else {
        dsSrvyParam.setValue(0, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1"));
        dsSrvyParam.setValue(1, "QUSTNB_TMPT_MNG_NO", dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"));
    }
    
    util.Submit.send(app, "subList3", function(pbSuccess) {
        if (pbSuccess) {

            var dsSrvyDgstfn = app.lookup("dsSrvyDgstfn");
            if (dsSrvyDgstfn.getRowCount() > 0) {
                var RcptSum = ValueUtil.fixNumber(0);       //총합
                for (var i = 0; i < 4; i++) {
                    var rspnsValue = dsSrvyDgstfn.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    RcptSum += ValueUtil.fixNumber(rspnsValue);
                }
    
                var OfrSum = ValueUtil.fixNumber(0);       //총합
                for (var i = 5; i < 8; i++) {
                    var rspnsValue = dsSrvyDgstfn.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    OfrSum += ValueUtil.fixNumber(rspnsValue);
                }
                    
                app.lookup("optRcptSum").value = RcptSum;
                app.lookup("optOfrSum").value = OfrSum;
                app.lookup("optRcptOpnn").value = dsSrvyDgstfn.getValue(4, "QESITM_RSPNS_CN");
                app.lookup("optOfrOpnn").value = dsSrvyDgstfn.getValue(8, "QESITM_RSPNS_CN");
                app.lookup("optGnrlsOpnn").value = dsSrvyDgstfn.getValue(9, "QESITM_RSPNS_CN");
            }
            var dsList = app.lookup("dsList");
            // 
            if (ValueUtil.isNull(dsSrvyDgstfn.getValue(0, "QESITM_SINGL_RSPNS_VALUE"))) {
                if (ValueUtil.isNull(dsList.getValue(0, "DGSTFN_EXMN_YMD"))) {
                    dsList.setValue(0, "DGSTFN_EXMN_YMD", sToday);
                }
            }
        }
            
        util.Control.redraw(app, "grpData");
                
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doEntrncXtndList(psStatus){
    //조회 서브미션 호출
    util.Submit.send(app, "subEntrncXtndList", function(pbSuccess){
        if(pbSuccess) {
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
        util.Control.setEnable(app, false, ["btnDsgtfn" ,"btnSaveEntrn", "btnCrtron"]);//버튼제어
    } else if(msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btnDsgtfn", "btnSaveEntrn", "btnCrtron"]);//버튼제어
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
    
    doOnLoad(true);
    
}

function callList(poData1, poData2){  
    caseMngNo = poData1;
    caseMngOdrno = poData2;
//    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO", poData1); // 사례관리번호
//    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);
    //doList();
    doOnLoad();

    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    setDtlStts(msCrudType);    

}
exports.callList = callList;

function chkVal(){
    var cmbPstrtrResdn = app.lookup("cmbPstrtrResdn1").value;
    if(ValueUtil.isNull(cmbPstrtrResdn)){
        util.Msg.alert(app, "퇴소후 거주현황은 필수입니다.");
        return false;
    }
    if(cmbPstrtrResdn == "99"){
        if(ValueUtil.isNull(app.lookup("ipbPstrtrResdnEtc").value)){
            util.Msg.alert(app, "퇴소후 거주현황 기타내용은 필수입니다.");
            app.lookup("ipbPstrtrResdnEtc").focus();
            return false;
        }
    }
    var rdbPstrtrSchulw = app.lookup("rdbPstrtrSchulw").value;
    if(ValueUtil.isNull(rdbPstrtrSchulw)){
        util.Msg.alert(app, "퇴소후 학업현황은 필수입니다.");
        return false;
    }
    if(rdbPstrtrSchulw == "99"){
        if(ValueUtil.isNull(app.lookup("ipbPstrtrSchulwEtc").value)){
            util.Msg.alert(app, "퇴소후 학업현황 기타내용은 필수입니다.");
            app.lookup("ipbPstrtrSchulwEtc").focus();
            return false;
        }
    }
    var rdbPstrtrSlfrl = app.lookup("rdbPstrtrSlfrl").value;
    if(ValueUtil.isNull(rdbPstrtrSlfrl)){
        util.Msg.alert(app, "퇴소후 자립현황은 필수입니다.");
        return false;
    }
    
    if(rdbPstrtrSlfrl == "99"){
        if(ValueUtil.isNull(app.lookup("ipbPstrtrSlfrl").value)){
            util.Msg.alert(app, "퇴소후 자립현황 기타내용은 필수입니다.");
            app.lookup("ipbPstrtrSlfrl").focus();
            return false;
        }
    } else if (rdbPstrtrSlfrl == "02") {
        if(ValueUtil.isNull(app.lookup("cmbPstrtrSubSlfrl").value)){
            util.Msg.alert(app, "퇴소후 자립현황 취업유형은 필수입니다.");
            app.lookup("cmbPstrtrSubSlfrl").focus();
            return false;
        }
    }
    
    if (!util.validate(app, "grdList")) return false;
    
    //for 설문대상자(SBB110)
    var dsList2 = app.lookup("dsList2");
    dsList2.addRow();
    dsList2.setValue(0, "CASE_MNG_NO", caseMngNo);
    dsList2.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);
    
    return true;
}
exports.chkVal = chkVal;


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbPstrtrResdnSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbPstrtrResdn = e.control;

    var cmbPstrtrResdn = cmbPstrtrResdn.value;
    app.lookup("cmbPstrtrResdn2").value = "";

    if (cmbPstrtrResdn == "99") {
        util.Control.setVisible(app, true,  ["ipbPstrtrResdnEtc"]);  //퇴소후거주현황 기타
    } else {
        util.Control.setVisible(app, false,  ["ipbPstrtrResdnEtc"]);  //퇴소후거주현황 기타
        app.lookup("ipbPstrtrResdnEtc").value = "";
    }     

    if (cmbPstrtrResdn == "05" || cmbPstrtrResdn == "06" ||
        cmbPstrtrResdn == "07" || cmbPstrtrResdn == "09" ) {
        util.Control.setVisible(app, true,  ["cmbPstrtrResdn2"]);  //퇴소후거주현황 소분류
    } else {
        util.Control.setVisible(app, false,  ["cmbPstrtrResdn2"]);  //퇴소후거주현황 소분류
    }     

}


/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdbPstrtrSchulwItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdbPstrtrSchulw = e.control;

    if (rdbPstrtrSchulw.value == "99") {
        util.Control.setVisible(app, true,  ["ipbPstrtrSchulwEtc"]);  //퇴소후학업현황 기타
    } else {
        util.Control.setVisible(app, false,  ["ipbPstrtrSchulwEtc"]);  //퇴소후학업현황  기타
        app.lookup("ipbPstrtrSchulwEtc").value = "";
    } 
    
}


/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdbPstrtrSlfrlItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdbPstrtrSlfrl = e.control;
    var dsList = app.lookup("dsList");
    //기타(직접입력)
    if (rdbPstrtrSlfrl.value == "99") {
        util.Control.setVisible(app, true,  ["ipbPstrtrSlfrl"]);  //퇴소후자립현황 기타        
        util.Control.setVisible(app, false,  ["optOccpCl3","cmbPstrtrSubSlfrl"]);  //취업(비정규직) 부가정보
        dsList.setValue(0, "PSTRTR_SLFRL_DTL_SE_CD", null);
    } else if (rdbPstrtrSlfrl.value == "02") {
        util.Control.setVisible(app, false,  ["ipbPstrtrSlfrl"]);  //퇴소후자립현황  기타
        util.Control.setVisible(app, true,  ["optOccpCl3","cmbPstrtrSubSlfrl"]);  //취업(비정규직) 부가정보
        dsList.setValue(0, "PSTRTR_SLFRL_ETC_CN", null);
    }else {
        util.Control.setVisible(app, false,  ["optOccpCl3", "cmbPstrtrSubSlfrl"]);  //취업(비정규직) 부가정보
        util.Control.setVisible(app, false,  ["ipbPstrtrSlfrl"]);  //퇴소후자립현황  기타
        dsList.setValue(0, "PSTRTR_SLFRL_DTL_SE_CD", null);
        dsList.setValue(0, "PSTRTR_SLFRL_ETC_CN", null);
    } 

    if (rdbPstrtrSlfrl.value == "01") { //취업(정규직) -> 취업일자, 취업기관명, 직업분류코드 입력
        
        util.Control.setReadOnly(app, false, ["dtiEmpymnYmd", "ipbEmpymnInstNm", "cmbOccpCl"]);

        var optEmpymnYmd = app.lookup("optEmpymnYmd");
        optEmpymnYmd.value = "취업일자";

        var optEmpymnInstNm = app.lookup("optEmpymnInstNm");
        optEmpymnInstNm.value = "취업기관명";

    } else if (rdbPstrtrSlfrl.value == "02") { //취업(비정규직) -> 취업일자, 취업기관명, 직업분류코드 입력
        util.Control.setReadOnly(app, false, ["dtiEmpymnYmd", "ipbEmpymnInstNm", "cmbOccpCl"]);

        var optEmpymnYmd = app.lookup("optEmpymnYmd");
        optEmpymnYmd.value = "취업일자";

        var optEmpymnInstNm = app.lookup("optEmpymnInstNm");
        optEmpymnInstNm.value = "취업기관명";
        
    } else if (rdbPstrtrSlfrl.value == "03") { //창업 -> 창업일자, 창업기관명 입력

        util.Control.setReadOnly(app, false, ["dtiEmpymnYmd", "ipbEmpymnInstNm"]);
        util.Control.setReadOnly(app, true, ["cmbOccpCl"]);

        var optEmpymnYmd = app.lookup("optEmpymnYmd");
        optEmpymnYmd.value = "창업일자";

        var optEmpymnInstNm = app.lookup("optEmpymnInstNm");
        optEmpymnInstNm.value = "창업기관명";
    } else {
        util.Control.setReadOnly(app, true, ["dtiEmpymnYmd", "ipbEmpymnInstNm", "cmbOccpCl"]);

        var optEmpymnYmd = app.lookup("optEmpymnYmd");
        optEmpymnYmd.value = "취업일자";

        var optEmpymnInstNm = app.lookup("optEmpymnInstNm");
        optEmpymnInstNm.value = "취업기관명";
    } 
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    if (cmb3.value != "99") {
        util.Grid.setCellValue(app, "grdList", "ENTRNC_XTND_CS_ETC_CN", "", vnRowIdx); //연장사유기타내용
    }
    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(e){
    var comGridBtn = e.control;

    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    util.DataSet.setValue(app, "dsEntrncXtnd", vnRowIdx, "CASE_MNG_NO", caseMngNo);
    util.DataSet.setValue(app, "dsEntrncXtnd", vnRowIdx, "CASE_MNG_ODRNO", caseMngOdrno);

    util.DataSet.setValue(app, "dsEntrncXtnd", vnRowIdx, "PIC_NO", sUserNo);
    util.DataSet.setValue(app, "dsEntrncXtnd", vnRowIdx, "PIC_NM", sUserNm);
    util.DataSet.setValue(app, "dsEntrncXtnd", vnRowIdx, "INST_NO", sInstNo);
    util.DataSet.setValue(app, "dsEntrncXtnd", vnRowIdx, "INST_NM", sInstNm);
    
    //util.Grid.setCellValue(app, "grdList", "PRTCTN_DSPS_XTND_CS_ETC_CN", "", vnRowIdx); //연장사유기타내용
    
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgEntrncXtndSelectionChange(e){
    var cbgEntrncXtnd = e.control;
    
    if (cbgEntrncXtnd.value == "1") {
//        util.Control.setVisible(app, true, ["grpCont2"]);  //입소연장정보
        util.Control.setEnable(app, true, ["comGridBtn", "btnSaveEntrn"]);  //입소연장정보 버튼

        util.Control.setEnable(app, false, ["grp1", "grpPstrtrSchulw2", "grpPstrtrSlfrl2"]);  //퇴소후정보
        util.Control.setEnable(app, false, ["dtiEmpymnYmd", "ipbEmpymnInstNm", "cmbOccpCl", "cmnaddrsearch1"]);  //퇴소후정보
        util.Control.setEnable(app, false, ["grpSrvcDgstfn2"]);  //만족도조사 등록 버튼
    } else {
//        util.Control.setVisible(app, false, ["grpCont2"]);  //입소연장정보

        util.Control.setEnable(app, false, ["comGridBtn", "btnSaveEntrn"]);  //입소연장정보 버튼

        util.Control.setEnable(app, true, ["grp1", "grpPstrtrSchulw2", "grpPstrtrSlfrl2"]);  //퇴소후정보
        util.Control.setEnable(app, true, ["dtiEmpymnYmd", "ipbEmpymnInstNm", "cmbOccpCl", "cmnaddrsearch1"]);  //퇴소후정보
        util.Control.setEnable(app, true, ["grpSrvcDgstfn2"]);  //만족도조사 등록 버튼
    }
    
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComGridBtnSave(e){
    var comGridBtn = e.control;

    //입소연장정보 check
    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subEntrncXtndSave", function(pbSuccess){
        if(pbSuccess){
            doEntrncXtndList("save");
        }
    });
    
}

/*
 * "입소연장정보 저장" 버튼(btnSaveEntrn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveEntrnClick(e){
    var btnSaveEntrn = e.control;
    
    //입소연장정보 check
    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subEntrncXtndSave", function(pbSuccess){
        if(pbSuccess){
            doEntrncXtndList("save");
        }
    });
}

/*
 * "등록" 버튼(btnCrtron)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCrtronClick(e){
    var btnCrtron = e.control;

    var dsSrvyCrtron = app.lookup("dsSrvyCrtron");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbMngNo = ""; //설문지관리번호
    
    if (dsSrvyCrtron.getRowCount() > 0) {
        qustnbMngNo = dsSrvyCrtron.getValue(0, "QUSTNB_MNG_NO");
    }
    
    var initValue = {
        "QUSTNB_TMPT_MNG_NO": dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE2"),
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
 * "등록" 버튼(btnDsgtfn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDsgtfnClick(e){
    var btnDsgtfn = e.control;
    
        var dsSrvyDgstfn = app.lookup("dsSrvyDgstfn");
    var dsQustnbKnd = app.lookup("dsQustnbKnd"); //설문지종류구분코드
    var qustnbTmptMngNo = "";                    //설문지템프번호
    var qustnbMngNo = "";                        //설문지관리번호

    if (untTaskwk == "U04") { //쉼터
        qustnbTmptMngNo = dsQustnbKnd.getValue(0, "ADDTNG_MNG_VALUE1");
    } else {
        qustnbTmptMngNo = dsQustnbKnd.getValue(1, "ADDTNG_MNG_VALUE1");
    }

    if (dsSrvyDgstfn.getRowCount() > 0 ) {  //조회 또는 설문지 생성시 존재하는 설문지 번호를 가져 온다
        qustnbMngNo = dsSrvyDgstfn.getValue(0, "QUSTNB_MNG_NO");
    }

    var initValue = {
        "QUSTNB_TMPT_MNG_NO": qustnbTmptMngNo,
        "QUSTNB_MNG_NO" : qustnbMngNo,
        "CASE_MNG_NO": caseMngNo,
        "CASE_MNG_ODRNO": caseMngOdrno,
        "dsSrvy" : dsSrvyDgstfn,
        "QUSTNB_TMPT_NM": "만족도조사",
        "QUSTNB_NM": "만족도조사",
    };
    
    util.Dialog.open(app, "app/cysns/casemng/casereg/srvcEvlPopup", "만족도조사", 1000, 760, function(e) {
        //QESITM_SINGL_RSPNS_VALUE

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            if (voReturnVal.rtnType == "Save" ) {
                
                var RcptSum = ValueUtil.fixNumber(0);       //총합
                for (var i = 0; i < 4; i++) {
                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    RcptSum += ValueUtil.fixNumber(rspnsValue);
                }
    
                var OfrSum = ValueUtil.fixNumber(0);       //총합
                for (var i = 5; i < 8; i++) {
                    var rspnsValue = voReturnVal.dsList.getValue(i, "QESITM_SINGL_RSPNS_VALUE");
                    OfrSum += ValueUtil.fixNumber(rspnsValue);
                }
                    
                app.lookup("optRcptSum").value = RcptSum;
                app.lookup("optOfrSum").value = OfrSum;
                app.lookup("optRcptOpnn").value = voReturnVal.dsList.getValue(4, "QESITM_RSPNS_CN");
                app.lookup("optOfrOpnn").value = voReturnVal.dsList.getValue(8, "QESITM_RSPNS_CN");
                app.lookup("optGnrlsOpnn").value = voReturnVal.dsList.getValue(9, "QESITM_RSPNS_CN");

                //만족도조사 설문
                app.lookup("dsSrvyDgstfn").build(voReturnVal.dsList.getRowDataRanged());
                app.lookup("dsSrvyRelmDgstfn").build(voReturnVal.ds2.getRowDataRanged());
            }
        } 
        
    }, initValue);
    
}
