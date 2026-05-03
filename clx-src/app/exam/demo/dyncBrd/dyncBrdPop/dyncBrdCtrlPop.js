/************************************************
 * @파일명 : createBoardCtrlPop.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 1. 22. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue["NTABRD_COL_ESNTAL_ID"]) {
        
        util.DataMap.setValue(app, "dmParam", "NTABRD_COL_NM", voInitValue["NTABRD_COL_NM"]);
        util.DataMap.setValue(app, "dmParam", "NTABRD_COL_TYPE_NM", voInitValue["NTABRD_COL_TYPE_NM"]);
        util.DataMap.setValue(app, "dmParam", "ESNTL_YN", voInitValue["ESNTL_YN"]);
        util.DataMap.setValue(app, "dmParam", "CMMNS_CD_ID", voInitValue["CMMNS_CD_ID"]);
        util.DataMap.setValue(app, "dmParam", "CMMNS_CD_NM", voInitValue["CMMNS_CD_NM"]);
        util.DataMap.setValue(app, "dmParam", "WDTH_MXMM_PLACEM_YN", voInitValue["WDTH_MXMM_PLACEM_YN"]);
        util.DataMap.setValue(app, "dmParam", "WDTH_SZ", voInitValue["WDTH_SZ"]);
        
        if (voInitValue["WDTH_MXMM_PLACEM_YN"] != "Y")
            util.Control.setEnable(app, true, "nbeCtrlSize");
        
        setCtrlType(voInitValue["NTABRD_COL_TYPE_NM"]);
        
        util.Control.redraw(app, "grpSetting");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCtrlSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbCtrl = e.control;
    if (e.newSelection.length < 0) return;
    
    util.DataMap.setValue(app, "dmParam", "COL_BASS_VALUE", "");
    
    var vsNewCtrlType = e.newSelection[0].value;
    
    setCtrlType(vsNewCtrlType);
}

/**
 * 컨트롤 타입에 따라 구성
 * @param {String} psType 타입
 */
function setCtrlType(psType) {
    
    var voGrpSetLot = app.lookup("grpSetting").getLayout();
    
    if (psType == "COMBO" || psType == "RADIO") {
        util.Control.setEnable(app, true, "sipbCmnCode");
    } else {
        util.Control.setEnable(app, false, "sipbCmnCode");
        util.Control.setValue(app, "sipbCmnCode", "");
        util.DataMap.setValue(app, "dmParam", "CMMNS_CD_ID", "");
    }
}
/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbCtrlAreaSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdbCtrlArea = e.control;
    var vsNewValue = e.newSelection.value;
    
    if (vsNewValue == "N") {
        util.Control.setEnable(app, true, "nbeCtrlSize");
    } else {
        util.Control.setEnable(app, false, "nbeCtrlSize");
        util.Control.setValue(app, "nbeCtrlSize", 0);
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    var voParams = app.lookup("dmParam").getDatas();
    app.close(voParams);
}

/*
 * "닫기" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e) {
    var btnSave2 = e.control;
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onSipbCmnCodeSearch(e) {
    var sipbCmnCode = e.control;
    
    var voInitValue = {
        CMMNS_CD_ID: util.DataMap.getValue(app, "dmParam", "CMMNS_CD_ID"),
        CMMNS_CD_NM: util.DataMap.getValue(app, "dmParam", "CMMNS_CD_NM")
    }
    
    util.Dialog.open(app, "app/exam/demo/dyncBrd/dyncBrdPop/dyncBrdCmnCdPop", "공통코드 조회", 440, 540, function(e) {
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        if (returnValue) {
            util.DataMap.setValue(app, "dmParam", "CMMNS_CD_ID", returnValue["CMMNS_CD_ID"]);
            util.DataMap.setValue(app, "dmParam", "CMMNS_CD_NM", returnValue["CMMNS_CD_NM"]);
            
            util.Control.redraw(app, "grpData");
        }
        
    }, voInitValue, {
        headerMax: false
    });
}
