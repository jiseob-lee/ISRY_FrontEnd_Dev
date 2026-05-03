/************************************************
 * @파일명 : dayObservDiaryMng.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 9. 13. 오후 6:06:02
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var viewType = null;
var isSave = false;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            setDtlCrud("READ");
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            
            app.lookup("dmDtlParam").build(app.lookup("dsList").getRowData(0));
            doList("save");
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    var voDsDtlList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    viewType = psType
    
    if (!poData) return;
    voDsDtlList.clear();
    voDmDtlParam.clear();
    isSave = false;
    app.lookup("opt11").putValue(0);
    app.lookup("cmnbirthday1").birthDate = null;
    app.lookup("cmb1").clearSelection();
    app.lookup("ipb10").clear();
    
    voDmDtlParam.build(poData);
    
    // 화면 구성시 필요한 콤보데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (psType == "CREATE") {
            voDsDtlList.insertRowData(0, false, voDmDtlParam.getDatas());
            voDsDtlList.setValue(0, "TKCG_INST_NO", util.Auth.getUserInfo(app, "INST_NO"));
            setInitSelect(poData);
            setDtlCrud(psType);
        } else if (psType == "READ") {
            doList();
        }
    });
    
}
exports.setDtlData = setDtlData;

/**
 * 등록시 콤보박스의 초기선택을 설정
 */
function setInitSelect(poData) {
    var cmbBizYr = app.lookup("cmb5");
    var cmbSrvcExcnBiz = app.lookup("cmb6");
    var cmbTrpr = app.lookup("cmb9");
    
    if (ValueUtil.isNull(poData["BIZ_YR"]) && cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    if (ValueUtil.isNull(poData["SRVC_EXCN_BIZ_NO"]) && cmbSrvcExcnBiz.getItemCount() == 2)
        cmbSrvcExcnBiz.selectItem(1);
    if (ValueUtil.isNull(poData["MENTEE_NO"]) && cmbTrpr.getItemCount() == 2)
        cmbTrpr.selectItem(1);
    else
        onCmb9SelectionChange();
}

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var voDsList = app.lookup("dsList");
    
    viewType = psType
    
    util.Control.setEnable(app, true, ["cmb5", "cmb6", "cmb8", "cmb9"]);
    util.Control.setVisible(app, false, ["btn3", "btn4", "btn6"]);
    util.Control.setVisible(app, true, ["btn7"]);
    
    if (psType == "READ") {
        util.Control.setReadOnly(app, true, ["grp1", "grp6", "grp22", "cmb5", "cmb6", "cmb8", "cmb9", "dti1"]);
        if (userInfo["MDFCN_BUTTON_USE_YN"] == "Y")
            util.Control.setVisible(app, true, "btn4");
        
    } else if (psType == "UPDATE") {
        util.Control.setEnable(app, false, ["cmb5", "cmb6", "cmb8", "cmb9"]);
        util.Control.setReadOnly(app, false, ["grp1", "grp6", "grp22", "dti1"]);
        util.Control.setVisible(app, true, ["btn3", "btn6"]);
        app.lookup("dti1").focus();
        
    } else if (psType == "CREATE") {
        app.lookup("dti1").value = moment().format('YYYYMMDD');
        util.Control.setReadOnly(app, false, ["grp1", "grp6", "grp22", "cmb5", "cmb6", "cmb8", "cmb9", "dti1"]);
        util.Control.setVisible(app, true, ["btn3"]);
        app.lookup("cmb5").focus();
        
    }
    util.Control.redraw(app, "grpData");
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    var dsList = app.lookup("dsList");
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    if (ValueUtil.isNull(app.lookup("cmb6").value)) {
        util.Msg.alert(app, "WRN-M001", "과정명");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("cmb8").value)) {
        util.Msg.alert(app, "WRN-M001", "생활동");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("cmb9").value)) {
        util.Msg.alert(app, "WRN-M001", "대상자");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("dti1").value)) {
        util.Msg.alert(app, "WRN-M001", "작성일자");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb1").value)) {
        util.Msg.alert(app, "WRN-M001", "위생상태");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb2").value)) {
        util.Msg.alert(app, "WRN-M001", "건강상태");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb3").value)) {
        util.Msg.alert(app, "WRN-M001", "참여태도");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb4").value)) {
        util.Msg.alert(app, "WRN-M001", "행동특성");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb5").value)) {
        util.Msg.alert(app, "WRN-M001", "대인관계(지도자)");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb6").value)) {
        util.Msg.alert(app, "WRN-M001", "대인관계(또래)");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb7").value)) {
        util.Msg.alert(app, "WRN-M001", "개별목표 달성");
        return false;
    }
    
    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpData")) return false;
    // 입력 프리폼 변경사항 체크(프리폼에 데이터셋 바인딩시 동작)
    if (!util.FreeForm.isModified(app, "grpData", "MSG")) return false;
    
    util.Submit.send(app, "subCheck", function(pbSuccess) {
        if (pbSuccess) {
            var msg = app.lookup("subCheck").getMetadata("msg");
            if (ValueUtil.isNull(msg))
                util.Msg.confirm(app, "CRM-M001", null, function() {
                    doSave();
                });
            else if (dsList.getRowState(0) == cpr.data.tabledata.RowState.INSERTED)
                util.Msg.confirm(app, msg, null, function() {
                    dsList.setRowState(0, cpr.data.tabledata.RowState.UPDATED);
                    doSave()
                });
            else
                util.Msg.alert(app, msg);
        }
    });
}

/*
 * "목록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    util.DataSet.clear(app, "dsList");
    app.lookup("cmb9").clearSelection();
    var hostApp = app.getHostAppInstance();
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    app.lookup("dsList").revert();
    setDtlCrud("READ");
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb3SelectionChange(e) {
    var rdb3 = e.control;
    if (rdb3.value != '99')
        app.lookup("ipb4").value = null;
    app.lookup('ipb4').redraw();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb5SelectionChange(e) {
    var rdb5 = e.control;
    if (rdb5.value != '99')
        app.lookup("ipb6").value = null;
    app.lookup('ipb6').redraw();
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb6SelectionChange(e) {
    var rdb6 = e.control;
    if (rdb6.value != '99')
        app.lookup("ipb7").value = null;
    app.lookup('ipb7').redraw();
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb7SelectionChange(e) {
    var rdb7 = e.control;
    if (rdb7.value != '99')
        app.lookup("ipb11").value = null;
    app.lookup('ipb11').redraw();
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e) {
    var rdb1 = e.control;
    if (rdb1.value != '99')
        app.lookup("ipb3").value = null;
    app.lookup('ipb3').redraw();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb2SelectionChange(e) {
    var rdb2 = e.control;
    if (rdb2.value != '02')
        app.lookup("ipb1").value = null;
    app.lookup("ipb1").redraw();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb4SelectionChange(e) {
    var rdb4 = e.control;
    if (rdb4.value != '99')
        app.lookup("ipb5").value = null;
    app.lookup("ipb5").redraw();
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDti1BeforeValueChange(e) {
    var dti1 = e.control;
    if (e.newValue > moment().format("YYYYMMDD")) {
        util.Msg.alert(app, "오늘 날짜까지만 작성 가능합니다.");
        e.preventDefault();
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e) {
    var dti1 = e.control;
    var opt11 = app.lookup("opt11");
    var cmb6 = app.lookup("cmb6");
    var voDsSrvcExcnBizCmb = app.lookup("dsSrvcExcnBizCmb");
    
    var ddOdrno = DateUtil.getDiffDay(voDsSrvcExcnBizCmb.getValue(cmb6.getSelectedDataSetIndices(), "SRVC_EXCN_BIZ_BGNG_YMD"), dti1.value);
    
    if (ddOdrno > 0)
        opt11.value = ddOdrno;
    else
        opt11.putValue(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e) {
    var cmb6 = e.control;
    var dti1 = app.lookup("dti1");
    var opt11 = app.lookup("opt11");
    var voDsSrvcExcnBizCmb = app.lookup("dsSrvcExcnBizCmb");
    
    var ddOdrno = DateUtil.getDiffDay(voDsSrvcExcnBizCmb.getValue(cmb6.getSelectedDataSetIndices(), "SRVC_EXCN_BIZ_BGNG_YMD"), dti1.value);
    
    if (ddOdrno > 0)
        opt11.value = ddOdrno;
    else
        opt11.putValue(0);
    
    app.lookup("cmb5").selectItemByValue(voDsSrvcExcnBizCmb.getValue(cmb6.getSelectedDataSetIndices(), "BIZ_YR"), false);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange() {
    var dsMentee = app.lookup("dsMentee");
    var idx = app.lookup("cmb9").getSelectedDataSetIndices();
    
    if (ValueUtil.isNull(idx))
        return false;
    
    var brdt = dsMentee.getValue(idx, "BRDT");
    app.lookup("cmnbirthday1").birthDate = brdt;
    util.Control.setValue(app, "cmb1", dsMentee.getValue(idx, "SXDC_SE_CD"));
    util.Control.setValue(app, "ipb10", dsMentee.getValue(idx, "ACBG_GRADE"));
    
    if (!isSave)
        util.Control.setValue(app, "cmnAutoHeightTextarea3", dsMentee.getValue(idx, "GNRLZ_OPIN_DTL_CN"));
    util.Control.redraw(app, "cmnAutoHeightTextarea3");
    
    app.lookup("cmb8").selectItemByValue(dsMentee.getValue(idx, "ALTMNT_GROUP_SCLAS_SE_CD"), false);
    app.lookup("cmb6").selectItemByValue(dsMentee.getValue(idx, "SRVC_EXCN_BIZ_NO"), false);
    app.lookup("cmb5").selectItemByValue(app.lookup("dsSrvcExcnBizCmb").getValue(app.lookup("cmb6").getSelectedDataSetIndices(), "BIZ_YR"), false);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb8SelectionChange(e) {
    var cmb9 = app.lookup("cmb9");
    
    if (cmb9.getItemCount() == 2)
        cmb9.selectItem(1);
    else
        cmb9.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    var cmb6 = app.lookup("cmb6")
    
    if (cmb6.getItemCount() == 2) {
        cmb6.selectItem(1);
    } else
        cmb6.selectItem(0);
}