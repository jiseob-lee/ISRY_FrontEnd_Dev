/************************************************
 * @파일명 : intrvwSchdlMng.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2023. 1. 4. 오후 2:16:01
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var selectedRowIdx = null;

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
            
        }
    });
}

/**
 * 데이터 저장
 */
function doInsert() {
    // 저장 서브미션 호출
    util.Submit.send(app, "subInsert", function(pbSuccess) {
        if (pbSuccess) {
            var subInsert = app.lookup("subInsert");
            var alert = subInsert.getMetadata("alert");
            
            if (ValueUtil.isNull(alert))
                doList("save");
            else
                util.Msg.alert(app, alert);
        }
    });
}

/**
 * 데이터 수정
 */
function doUpdate() {
    // 저장 서브미션 호출
    util.Submit.send(app, "subUpdate", function(pbSuccess) {
        if (pbSuccess) {
            var subUpdate = app.lookup("subUpdate");
            var alert = subUpdate.getMetadata("alert");
            
            if (ValueUtil.isNull(alert))
                onBtn6Click("save");
            else
                util.Msg.alert(app, alert);
        }
    });
}

/**
 * 데이터 삭제
 */
function doDelete() {
    // 저장 서브미션 호출
    util.Submit.send(app, "subDelete", function(pbSuccess) {
        if (pbSuccess) {
            var subDelete = app.lookup("subDelete");
            var alert = subDelete.getMetadata("alert");
            
            if (ValueUtil.isNull(alert))
                doList("save");
            else
                util.Msg.alert(app, alert);
        }
    });
}

/**
 * 신청자목록 조회
 */
function doAplcntList(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subAplcntList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            util.DataMap.setValue(app, "dmSearch", "INTRVW_YMD", moment().format("YYYYMMDD"));
            
            util.Control.redraw(app, "grpData");
        }
    });
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e) {
    
    var dsList = app.lookup("dsList");
    var aplyNope = e.row.getValue("APLY_NOPE")
    
    if (e.columnName == "LIST" && aplyNope > 0) {
        
        // 대상버튼 click
        app.lookup("grpData").getLayout().setRowVisible(2, true);
        
        app.lookup("dmTmpParam").build(e.row.getRowData());
        
        doAplcntList();
        
    } else if (e.columnName == "REVISE") {
        
        // 수정버튼 click
        
        if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
            util.Msg.alert(app, "수정 권한이 없습니다.");
            return;
        }
        
        var grp4 = app.lookup("grp4");
        
        util.Control.setReadOnly(app, true, ["cmb1"]);
        util.Control.setVisible(app, false, ["btn1", "btn7"]);
        util.Control.setVisible(app, true, ["btn5", "btn6"]);
        
        util.DataSet.revertRow(app, "dsList", selectedRowIdx)
        
        selectedRowIdx = e.rowIndex;
        grp4.setBindContext(new cpr.bind.DataRowContext(dsList, selectedRowIdx));
        app.lookup("comFormTitle2").title = "면접일정 수정";
        
        util.Control.redraw(app, "grpForm2");
        
    } else if (e.columnName == "DEL" && aplyNope == 0) {
        
        // 삭제버튼 click
        
        if (userInfo["DEL_BUTTON_USE_YN"] != "Y") {
            util.Msg.alert(app, "삭제 권한이 없습니다.");
            return;
        }
        
        util.Msg.confirm(app, "CRM-M002", null, function() {
            dsList.deleteRow(e.rowIndex);
            doDelete();
        });
    }
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(psStatus) {
    
    var dmSearch = app.lookup("dmSearch");
    var grp4 = app.lookup("grp4");
    
    util.Control.setReadOnly(app, false, ["cmb1"]);
    util.Control.setVisible(app, true, ["btn1", "btn7"]);
    util.Control.setVisible(app, false, ["btn5", "btn6"]);
    
    util.DataSet.revertRow(app, "dsList", selectedRowIdx)
    grp4.setBindContext(new cpr.bind.DataMapContext(dmSearch));
    app.lookup("comFormTitle2").title = "면접일정 추가";
    
    util.Control.redraw(app, "grpForm2");
    
    doList(psStatus);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    doList();
}

/*
 * "추가" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    // 프리폼 내 컬럼 유효성 체크
    if (ValueUtil.isNull(app.lookup("cmb1").value)) {
        util.Msg.alert(app, "WRN-M001", "과정");
        return false;
    }
    if (ValueUtil.isNull(app.lookup("rdb1").value)) {
        util.Msg.alert(app, "WRN-M001", "시간");
        return false;
    }
    if (app.lookup("dti1").value + app.lookup("rdb1").value <= moment().format("YYYYMMDDHHmmss")) {
        util.Msg.alert(app, "INF-M000", "면접일정은 현재시간 이후로만 등록 가능합니다.");
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doInsert();
    });
}

/*
 * "저장" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) {
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") { // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.FreeForm.isModified(app, "grp4", "MSG")) return false;
    
    if (ValueUtil.isNull(app.lookup("rdb1").value)) {
        util.Msg.alert(app, "WRN-M001", "시간");
        return false;
    }
    if (app.lookup("dti1").value + app.lookup("rdb1").value <= moment().format("YYYYMMDDHHmmss")) {
        util.Msg.alert(app, "INF-M000", "면접일정은 현재시간 이후로만 등록 가능합니다.");
        return false;
    }
    
    doUpdate();
}

/*
 * "조회" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    doList();
}