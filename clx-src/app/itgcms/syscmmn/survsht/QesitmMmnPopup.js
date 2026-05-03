/************************************************
 * @파일명 : ITGCMS_SC_103_08.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 5. 9. 오후 4:28:30
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : KIM MYEONGHEE
 * [2022.07.21 Cha.Yoon.Hee 디자인 수정]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Control.redraw(app, "grp1");
            var seCd = app.lookup("cmbQesitmTypeSeCd");
            fncGridSetting(seCd.value);
            seCd.readOnly = true;
            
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
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    var isFormMof = util.FreeForm.isModified(app, "grp1");
    
    if (!isFormMof) {
        // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
        if (!util.Grid.isModified(app, "grd1", "MSG")) return false;
    }
    
    // 유효성 체크
    if (!util.validate(app, ["grd1", "grp1"])) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            app.close();
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    // 항목순서 적용
    
    var dslist = app.lookup("dsList");
    var rowCount = dslist.getRowCount();
    
    var ds1 = app.lookup("ds1").getRow(0);
    
    if(""==ds1.getValue("QESITM_CN") || null == ds1.getValue("QESITM_CN")){
        util.Msg.alert(app, "문항내용을 등록해주세요.", "", "", "");
        return;
    }
    if (rowCount <= 0) {
        util.Msg.alert(app, "문항보기를 작성하십시오.", "", "", "");
        return;
    }

    for (var i = 0; i < rowCount; i++) {
        dslist.getRow(i).setValue("SRVY_QESITM_EXMPL_SQNCE", i);
    }
    
    doSave();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    var ds = app.lookup("dmSearch");
    
    if (voInitValue["QESITM_MNG_NO"]) {
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        
        ds.setValue("QESITM_MNG_NO", voInitValue["QESITM_MNG_NO"]);
    }
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            //voInitValue 값이 있으면 문의항목 조회
            if (voInitValue["QESITM_MNG_NO"]) {
                doList();
            } else {
                
                var addedRow = app.lookup("ds1").addRow();
                var rowData = {
                    "QESITM_MNG_NO": "",
                    "QESITM_CN": "",
                    "QESITM_DSCRP_CN": "",
                    "QESITM_TYPE_SE_CD": "01",
                    "ESNTL_YN": "N",
                    "USE_YN": "Y"
                };
                addedRow.setRowData(rowData);
                util.Control.redraw(app, "grp1");
            }
            app.lookup("cmbQesitmTypeSeCd").focus();
        }
    });
}

/*
 * "위로" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    /** @type cpr.controls.Grid */
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var prevRow = null;
    if (rowIndex - 1 >= 0) {
        prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    }
    
    var row = ds.getRow(rowIndex);
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");
    var prevIdx = prevRowIndexSameLevel(ds, rowIndex);
    
    if (prevRow != null) {
        var newRowData = row.getRowData();
        
        for (var i = nextIdx - 1; i >= rowIndex; i--) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.insertRowData(prevIdx + i, false, selectedRows[selectedRows.length - i - 1]);
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.deleteRow(rowIndex + selectedRows.length + i);
        }
        
        ds.commit();
        
        grd.selectRows([prevIdx]);
    }
}

/*
 * "아래로" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    /** @type cpr.controls.Grid */
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var nextRow = null;
    if (rowIndex + 1 < rowCount) {
        nextRow = ds.getRow(nextRowIndexSameLevel(ds, rowIndex));
    }
    
    var row = ds.getRow(rowIndex);
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex);
    var nextIdx2 = nextIdx == ds.getRowCount() ? ds.getRowCount() - 1 : nextRowIndexSameLevel(ds, nextIdx, "small");
    
    if (nextRow != null) {
        var newRowData = row.getRowData();
        
        if (nextIdx == ds.getRowCount()) {
            return;
        }
        
        for (var i = rowIndex; i < nextIdx; i++) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.insertRowData(nextIdx2 + i, false, selectedRows[i]);
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.deleteRow(rowIndex + i);
        }
        
        ds.commit();
        grd.selectRows([rowIndex + nextIdx2 - nextIdx]);
    }
    
}

function prevRowIndexSameLevel(ds, rowIndex) {
    
    var header = ds.getHeader("CMMNS_CD_LEVELA_NO");
    //console.log("header", header);
    
    if (header == null) {
        var rowCount = ds.getRowCount();
        return rowIndex < 1 ? 0 : rowIndex - 1;
    }
    
    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("CMMNS_CD_LEVELA_NO");
    
    var findRows = ds.findAllRow("CMMNS_CD_LEVELA_NO <= " + currRow.getValue("CMMNS_CD_LEVELA_NO"));
    
    //console.log("findRows2", findRows);
    
    var prevIdx = rowIndex;
    
    for (var i = 0; i < findRows.length; i++) {
        if (rowIndex > findRows[i].getIndex()) {
            prevIdx = findRows[i].getIndex();
        } else {
            if (i == 0) {
                return -1;
            } else if (findRows[i - 1].getValue("CMMNS_CD_LEVELA_NO") < currRow.getValue("CMMNS_CD_LEVELA_NO")) {
                return -1;
            } else {
                return prevIdx;
            }
        }
    }
    
    return -1;
}

function nextRowIndexSameLevel(ds, rowIndex, small) {
    
    var header = ds.getHeader("CMMNS_CD_LEVELA_NO");
    //console.log("header", header);
    
    if (header == null) {
        var rowCount = ds.getRowCount();
        return rowIndex + 1 >= rowCount ? rowCount : rowIndex + 1;
    }
    
    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("CMMNS_CD_LEVELA_NO");
    
    var findRows = ds.findAllRow("CMMNS_CD_LEVELA_NO <= " + currRow.getValue("CMMNS_CD_LEVELA_NO"));
    
    console.log("findRows1", findRows);
    
    if (findRows[findRows.length - 1].getIndex() == rowIndex) {
        return ds.getRowCount();
    }
    
    var nextIdx = rowIndex;
    
    for (var i = findRows.length - 1; i >= 0; i--) {
        if (rowIndex < findRows[i].getIndex()) {
            nextIdx = findRows[i].getIndex();
        } else {
            if (rowIndex == nextIdx) {
                return ds.getRowCount();
            } else {
                if (small != "small" && findRows[i + 1].getValue("CMMNS_CD_LEVELA_NO") < currRow.getValue("CMMNS_CD_LEVELA_NO")) {
                    return ds.getRowCount();
                } else {
                    return nextIdx;
                }
            }
        }
    }
    
    return ds.getRowCount();
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbQesitmTypeSeCdBeforeSelectionChange(e) {
    var cmbQesitmTypeSeCd = e.control;
    var dslist = app.lookup("dsList");
    var rcnt = dslist.getRowCount();
    if (rcnt > 0) {
        
        e.preventDefault();
        
        util.Msg.confirm(app, "문항유형을 변경하면 작성중인 보기내용이 삭제됩니다.\n변경하시겠습니까?", null, function() {
            var newSeletion = e.newSelection;
            var newValue = newSeletion[0].value;
            dslist.clearData();
            cmbQesitmTypeSeCd.selectItemByValue(newValue);
        });
        
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbQesitmTypeSeCdSelectionChange(e) {
    var cmbQesitmTypeSeCd = e.control;
    
    var val = cmbQesitmTypeSeCd.value;
    fncGridSetting(val);
}

function fncGridSetting(val) {
    
    var grd = app.lookup("grd1");
    var ipb1 = app.lookup("ipb1");
    var ipb2 = app.lookup("ipb2");
    
    if (val == "01") { //단일선택형
        grd.columnVisible(2, true);
        ipb1.readOnly = false;
        ipb1.userAttr("required", "Y");
        ipb2.userAttr("required", "Y");
    } else if (val == "02") { //다중선택형
        grd.columnVisible(2, false);
        ipb1.readOnly = false;
        ipb1.userAttr("required", "Y");
        ipb2.userAttr("required", "");
    } else if (val == "03") { //척도형
        grd.columnVisible(2, true);
        ipb1.readOnly = false;
        ipb1.userAttr("required", "Y");
        ipb2.userAttr("required", "Y");
    } else if (val == "04") { //서술형
        grd.columnVisible(2, false);
        ipb1.readOnly = true;
        ipb1.userAttr("required", "");
        ipb2.userAttr("required", "");
    }
    
}

/*
 * "닫기" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeInsert(e) {
    var comBtnGrid1 = e.control;
    var seCd = app.lookup("cmbQesitmTypeSeCd").value;
    
    var vaInsRowIdxs = app.lookup("dsList").getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    
    if (seCd == "04" && vaInsRowIdxs.length >= 1) {
        e.preventDefault();
    }
}

/*
 * "삭제" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){
    var btn1 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    console.log(dmSearch.getValue("QESITM_MNG_NO"));
    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function() {
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                util.Control.redraw(app, "grp1");
                var returnValue = app.lookup("dmReturn");
                
                if ("P" == returnValue.getValue("RETURN_VALUE")) {
                    util.Msg.alert(app, "삭제 되었습니다.");
                    app.close();
                } else if ("F" == returnValue.getValue("RETURN_VALUE")) {
                    util.Msg.alert(app, "해당 항목이 설문에 사용 중 입니다. \n 삭제 할 수 없습니다.");
                }
            }
        });
    }); 
}
