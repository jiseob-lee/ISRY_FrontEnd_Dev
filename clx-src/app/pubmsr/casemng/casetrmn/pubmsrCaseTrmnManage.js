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
            
            if (!psStatus) { //조회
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
            var dsList = app.lookup("dsList");
            if(dsList.getRowCount() == 0){
                dsList.addRow();
                dsList.setValue(0, "CASE_MNG_NO", caseMngNo);
                dsList.setValue(0, "CASE_MNG_ODRNO", caseMngOdrno);
            }

            util.Control.redraw(app, "grpData");
            
            // 퇴소후 거주현황  selection-change                    
            util.Control.dispatchEvent(app, "cmbPstrtrResdn", "selection-change");
            // 퇴소후 학업현황   item-click                    
            util.Control.dispatchEvent(app, "rdbPstrtrSchulw", "item-click");
            
        }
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

/*
 * main 화면 조회 
 */
function callList(poData1, poData2){  
    caseMngNo = poData1;
    caseMngOdrno = poData2;
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_NO", poData1); // 사례관리번호
    util.DataSet.setValue(app, "dsList", 0, "CASE_MNG_ODRNO", poData2); //사례관리차수
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("CASE_MNG_NO", poData1);
    dmListParam.setValue("CASE_MNG_ODRNO", poData2);
    doOnLoad(false);  //조회 false
//    doList();
}
exports.callList = callList;

/*
 * main 화면 수정버튼 클릭시 value check
 */
function chkVal(){
    
    var cmbPstrtrResdn = app.lookup("cmbPstrtrResdn").value;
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
        util.Control.setVisible(app, true,  ["cmbPstrtrResdn2"]);  //퇴소후거주현황 기타
    } else {
        util.Control.setVisible(app, false,  ["cmbPstrtrResdn2"]);  //퇴소후거주현황 기타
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

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbgEntrncXtndSelectionChange(e){
    var cbgEntrncXtnd = e.control;
    
    if (cbgEntrncXtnd.value == "1") {
//        util.Control.setVisible(app, true, ["grpCont2"]);  //입소연장정보
        util.Control.setEnable(app, true, ["comGridBtn"]);  //입소연장정보 버튼

        util.Control.setEnable(app, false, ["grp4", "grpPstrtrSchulw"]);  //퇴소후정보
    } else {
//        util.Control.setVisible(app, false, ["grpCont2"]);  //입소연장정보

        util.Control.setEnable(app, false, ["comGridBtn"]);  //입소연장정보 버튼
        util.Control.setEnable(app, true, ["grp4", "grpPstrtrSchulw"]);  //퇴소후정보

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
    
    var dsEntrncXtnd = app.lookup("dsEntrncXtnd");
    for (var i = 0; i < dsEntrncXtnd.getRowCount(); i++ ) {

        if (dsEntrncXtnd.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_SE_CD") == "04" &&
            ValueUtil.isNull(dsEntrncXtnd.getValue(i, "XTND_APLY_COURT_SE_CD"))) {
            util.Msg.alert(app, "연장법원신청을 등록해 주세요.");
            return false;
        }

        if (dsEntrncXtnd.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_SE_CD") == "99" &&
            ValueUtil.isNull(dsEntrncXtnd.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_ETC_CN"))) {
            util.Msg.alert(app, "연장신청자 기타(텍스트) 등록해 주세요.");
            return false;
        }

        if (!ValueUtil.isNull(dsEntrncXtnd.getValue(i, "PRTCTN_DSPS_XTND_APLCNT_SE_CD")) &&
            ValueUtil.isNull(dsEntrncXtnd.getValue(i, "PRTCTN_DSPS_XTND_CS_SE_CD"))) {
            util.Msg.alert(app, "연장사유를 등록해 주세요.");
            return false;
        }

        if (dsEntrncXtnd.getValue(i, "PRTCTN_DSPS_XTND_CS_SE_CD") == "99" &&
            ValueUtil.isNull(dsEntrncXtnd.getValue(i, "PRTCTN_DSPS_XTND_CS_ETC_CN"))) {
            util.Msg.alert(app, "연장사유 기타(텍스트)를 등록해 주세요.");
            return false;
        }

    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subEntrncXtndSave", function(pbSuccess){
        if(pbSuccess){
            doEntrncXtndList("save");
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComGridBtnBeforeDelete(e){
    var comGridBtn = e.control;

    var dsEntrncXtnd = app.lookup("dsEntrncXtnd");
    for (var i = 0; i < dsEntrncXtnd.getRowCount(); i++ ) {
        
        if (dsEntrncXtnd.getValue(i, "NEW_XTND_SE_CD") == "1") {
            util.Msg.alert(app, "감호처분연장기간정보가 등록되지 않았습니다.");
            app.lookup("ipbPstrtrSchulwEtc").focus();
            return false;
        }

    }
    
}
