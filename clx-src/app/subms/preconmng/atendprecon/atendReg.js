/************************************************
 * @파일명 : iluMngAttendanceCrud.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 11. 오후 2:50:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// 저장여부
var isSave = false;
// 기관번호
var vsInstNo = util.Auth.getUserInfo(app, "INST_NO");
// 기관유형
var vsInstType = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");
// 검색조건
var searchParam = null;

// 팝업화면 초기값
var voInitValue = null;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

function doList(psStatus) {
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            // 그리드 컨트롤을 다시 그립니다.
            app.lookup("grdList").redraw();
            app.lookup("cmb2").focus();
            
            if (pbSuccess) {
                if (psStatus == "save") {
                    //갱신된 데이터가 조회되었습니다.
                    util.Msg.notify(app, "INF-M005");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
                setCRUD("READ");
            }
            
            searchParam = app.lookup("dmParam").getDatas();
            if (app.lookup("dsList").getRowDataRanged().length == 0) {
                app.lookup("btnRevise").visible = false
            } else {
                app.lookup("btnRevise").visible = true
            }
        }
    });
}

function doSave() {
    // 데이터를 전송합니다. 이미 동일한 서브미션으로 전송 중인 경우 실행되지 않습니다.
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            app.lookup("dmParam").build(searchParam);
            doList("save");
        }
    });
}

function setCRUD(pbState) {
    switch (pbState) {
        case "READ":
            util.Control.setValue(app, "cmbAllAttd", null);
            util.Control.setValue(app, "cmbAllReason", null);
            util.Control.setEnable(app, false, ["grpGrdBtn", "btnFileSelect"]);
            util.Control.setReadOnly(app, true, "grdList");
            util.Control.setVisible(app, true, "btnRevise");
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
            break;
            
        case "UPDATE":
            util.Control.setEnable(app, true, ["grpGrdBtn", "btnFileSelect"]);
            util.Control.setReadOnly(app, false, "grdList");
            util.Control.setVisible(app, false, "btnRevise");
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
            break;
    }
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmbBizYr = app.lookup("cmbBizYr").value;
    var cmbSrvcExcn = app.lookup("cmb6").value;
    var voDsOperInst = app.lookup("dsInst");
    
    voDsOperInst.forEachOfUnfilteredRows(function(row) {
        var yrFilter = false;
        var noFilter = false;
        var bizYrArr = row.getValue("BIZ_YR").split('|');
        var srvcExcnBizNoArr = row.getValue("SRVC_EXCN_BIZ_NO").split('|');
        
        for (var idx = 1; idx < bizYrArr.length; idx++) {
            var bizYr = bizYrArr[idx];
            if (bizYr == cmbBizYr)
                yrFilter = true;
        }
        
        for (var idx = 1; idx < srvcExcnBizNoArr.length; idx++) {
            var srvcExcnBizNo = srvcExcnBizNoArr[idx];
            if (srvcExcnBizNo == cmbSrvcExcn || cmbSrvcExcn == '')
                noFilter = true;
        }
        
        if (yrFilter && noFilter)
            row.setValue("FILTER", 'Y');
        else
            row.setValue("FILTER", 'N');
    });
    
    var cmb5 = app.lookup("cmb5");
    
    if (cmb5.getItemCount() == 2)
        cmb5.selectItem(1);
    else if (!cmb5.getItemByValue(cmb5.value))
        cmb5.selectItem(0);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    // initValue가 있을경우 팝업으로 오픈간주
    voInitValue = app.getHostProperty("initValue");
    var voDmParam = app.lookup("dmParam");
    
    if (voInitValue) {
        var voLayout = app.getContainer().getLayout();
        
        util.Control.setVisible(app, false, ["appheader", "grpSearch"]);
        util.Control.setVisible(app, true, "btnClose");
        app.lookup("comGridTitle1").showExportExcel = false;
        
        // 다이얼로그 호출시 margin 속성 적용
        voLayout.topMargin = 15;
        voLayout.bottomMargin = 10;
        voLayout.leftMargin = 20;
        voLayout.rightMargin = 20;
        
        // 전달받은 initValue로 조회일차에 해당하는 데이터 재조회
        voDmParam.build(voInitValue.param)
    }
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var dsInst = app.lookup("dsInst");
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            if (voInitValue)
                doList();
            else
                onBtnSearchClear();
        }
    });
}

/*
 * "출석 일괄적용" 버튼(btnAllAttd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAllAttdClick(e) {
    var btnAllAttd = e.control;
    
    var vsCmbAllAttdVal = app.lookup("cmbAllAttd").value;
    
    if (ValueUtil.isNull(vsCmbAllAttdVal)) return;
    
    var voDsList = app.lookup("dsList");
    var vnRowCnt = voDsList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        voDsList.setValue(i, "ATNC_SE_CD", vsCmbAllAttdVal);
        if (vsCmbAllAttdVal != '01') {
            voDsList.setValue(i, "ATNC_CS_SE_CD", null);
            voDsList.setValue(i, "REAL_FILE_NM", null);
            voDsList.setValue(i, "ATFINO", null);
        }
    }
}

/*
 * "사유 일괄적용" 버튼(btnAllReason)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAllReasonClick(e) {
    var btnAllReason = e.control;
    
    var vsCmbAllReasondVal = app.lookup("cmbAllReason").value;
    
    if (ValueUtil.isNull(vsCmbAllReasondVal)) return;
    
    var voDsList = app.lookup("dsList");
    var vnRowCnt = voDsList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        if (voDsList.getValue(i, "ATNC_SE_CD") != '01') continue;
        voDsList.setValue(i, "ATNC_CS_SE_CD", vsCmbAllReasondVal)
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    // 입력 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    // 입력 그리드 변경사항 체크(그리드에 데이터셋 바인딩시 동작)
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
    
    var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK");
    var stdDay = moment();
    if (untTaskwk == 'U09')
        stdDay = stdDay.subtract(7, "day");
    var stdMonth = stdDay.format("YYYYMM");
    
    if (vsInstType != '6' && searchParam["ATNC_YMD"].substr(0, 6) < stdMonth) {
        util.Msg.alert(app, "INF-M000", "출석 수정 가능기간이 지났습니다.");
        return false;
    }
    
    doSave();
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    setCRUD("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    app.lookup("dsList").revert();
    
    setCRUD("READ");
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var cmbBizYr = app.lookup("cmbBizYr").value
    var cmb6 = app.lookup("cmb6").value
    var cmb5 = app.lookup("cmb5").value
    var cmb2 = app.lookup("cmb2").value
    var dti1 = app.lookup("dti1").value
    if (ValueUtil.isNull(cmbBizYr)) {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
    if (ValueUtil.isNull(cmb6)) {
        util.Msg.alert(app, "WRN-M001", "서비스실행사업");
        return false;
    }
    if (cmb5 == '') {
        util.Msg.alert(app, "WRN-M001", "교육기관");
        return false;
    }
    if (cmb2 == 'select') {
        util.Msg.alert(app, "WRN-M001", "교육과정");
        return false;
    }
    if (dti1 == '') {
        util.Msg.alert(app, "WRN-M001", "출결일");
        return false;
    }
    
    if (util.Grid.isModified(app, "grdList", "CRM", function() {
            doList();
        })) return false;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var cmbBizYr = app.lookup("cmbBizYr");
    var cmb6 = app.lookup("cmb6");
    var cmb5 = app.lookup("cmb5");
    var cmb2 = app.lookup("cmb2");
    
    util.DataMap.reset(app, "dmParam");
    
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    else
        cmbBizYr.selectItem(0);
    if (cmb6.getItemCount() == 2)
        cmb6.selectItem(1);
    if (cmb5.getItemCount() == 2)
        cmb5.selectItem(1);
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else
        cmb2.selectItem(0);
    app.lookup("dti1").putValue(moment().format('YYYYMMDD'));
    
    util.Control.redraw(app, "grpSearch");
    
    cmb5.focus();
    
    util.DataSet.clear(app, "dsList");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb1 = e.control;
    var grdList = app.lookup("grdList");
    var row = grdList.getSelectedRow();
    if (cmb1.value != '01') {
        row.setValue("ATNC_CS_SE_CD", null);
        row.setValue("REAL_FILE_NM", null);
        row.setValue("ATFINO", null);
    }
}

/*
 * "파일선택" 버튼(btnFileSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFileSelectClick(e) {
    var vcGrdList = app.lookup("grdList");
    var voDsList = app.lookup("dsList");
    var row = voDsList.getRow(vcGrdList.getSelectedRowIndex());
    
    if (row.getValue("ATNC_SE_CD"))
        var atnc = app.lookup("dsAtnc").findFirstRow("CMMNS_CD_VALUE=='" + row.getValue("ATNC_SE_CD") + "'").getValue("CMMNS_CD_VALUE_NM");
    if (row.getValue("ATNC_CS_SE_CD"))
        var atncCs = app.lookup("dsAtncCs").findFirstRow("CMMNS_CD_VALUE=='" + row.getValue("ATNC_CS_SE_CD") + "'").getValue("CMMNS_CD_VALUE_NM");
    else {
        alert("출석사유를 먼저 입력하세요.");
        return false;
    }
    
    var initValue = {
        name: row.getValue("TRPR_NM"),
        date: row.getValue("PTCPTN_YMD"),
        label: atnc,
        reasonNm: atncCs,
        SRVC_PVSN_NO: row.getValue("SRVC_PVSN_NO"),
        CASE_MNG_NO: row.getValue("CASE_MNG_NO"),
        CASE_MNG_ODRNO: row.getValue("CASE_MNG_ODRNO"),
        RESRCE_NO: row.getValue("RESRCE_NO")
    }
    
    util.Dialog.open(app, "app/subms/preconmng/atendprecon/atendPopup1", "사유에 대한 증빙서류", 700, 250, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        // returnValue 처리
        returnValue.forEach(function(each) {
            if (each) {
                row.setValue("ATFINO", each["ATFINO"]);
                row.setValue("REAL_FILE_NM", each["REAL_FILE_NM"]);
                row.setValue("ATCMFL_CL_NM", each["ATCMFL_CL_NM"]);
                return;
            }
        });
        
    }, initValue);
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e) {
    if (voInitValue)
        app.close(isSave);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.getItemByValue(cmb2.value))
        cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    var cmb6 = app.lookup("cmb6");
    var cmb5 = app.lookup("cmb5");
    
    if (cmb2.value != "select") {
        cmb6.selectItemByValue(cmb2.getSelectionFirst().row.getValue("SRVC_EXCN_BIZ_NO"));
        cmb5.selectItemByValue(cmb2.getSelectionFirst().row.getValue("INST_NO"));
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e) {
    var comBtnGrid1 = e.control;
    
    if (userInfo["DEL_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "삭제 권한이 없습니다.");
        e.preventDefault();
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbBizYrSelectionChange(e) {
    var cmbResrce = app.lookup("cmb2");
    var cmbExcnBiz = app.lookup("cmb6");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
        
    setCmbInstFilter();
    
    if (cmbExcnBiz.getItemCount() == 2)
        cmbExcnBiz.selectItem(1);
    else if (!cmbExcnBiz.getItemByValue(cmbExcnBiz.value))
        cmbExcnBiz.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e){
    var cmbResrce = app.lookup("cmb2");
    
    if (cmbResrce.getItemCount() == 2)
        cmbResrce.selectItem(1);
    else if (!cmbResrce.getItemByValue(cmbResrce.value))
        cmbResrce.selectItem(0);
        
    setCmbInstFilter();
}
