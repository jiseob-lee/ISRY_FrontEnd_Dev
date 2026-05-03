/************************************************
 * @파일명 : CommonCode.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2021. 12. 29. 오후 4:15:49
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/*
 * "신규" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCode");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd2");
    
    var rowCount = ds.getRowCount();
    
    //ds.addRow();
    var rowIndex = grd.getSelectedRowIndex();
    
    //if (rowCount > 0 && rowIndex == -1) {
        //return;
    //}
    
    var CMMNS_CD_LEVELA_NO = 1;
    var upMenuId = 0;
    //var topMenuId = 1;
    
    if (rowCount > 0) {
        
        if (rowIndex > -1) {
            
            var selectedRow = grd.getSelectedRow();
            
            CMMNS_CD_LEVELA_NO = Number(selectedRow.getValue("CMMNS_CD_LEVELA_NO"));
            upMenuId = selectedRow.getValue("CMMNS_CD_LEVELA_NO") == 1 ? -1 : 0;
            //topMenuId = selectedRow.getValue("topMenuId") == null ? selectedRow.getValue("CMMNS_CD_ID") : selectedRow.getValue("topMenuId");
            
            if (upMenuId == 0) {
                for (var i = rowIndex; i >= 0; i--) {
                    if (ds.getRow(i).getValue("CMMNS_CD_LEVELA_NO") < CMMNS_CD_LEVELA_NO) {
                        upMenuId = ds.getRow(i).getValue("CMMNS_CD_ID");
                        break;
                    }
                }
            } else if (upMenuId == -1) {
                upMenuId = 0;
            }
        }
    }
    
    //util.Submit.send(app, "subMaxCodeId", function(){
        
        //var dmMaxMenuId = app.lookup("dmMaxCodeId");
        //var maxMenuId = dmMaxMenuId.getValue("maxCodeId");
        
        //console.log("maxCodeId", maxMenuId);
        
        var newRowData = {
            //"CMMNS_CD_ID": Number(maxMenuId),
            "CMMNS_CD_ID": "", 
            "CMMNS_CD_NM": "", 
            "UP_CMMNS_CD_ID": upMenuId + "",
            "CMMNS_CD_DSCRP_CN": "",
            "CMMNS_CD_LEVELA_NO": CMMNS_CD_LEVELA_NO
        };
        
        if (rowCount == 0) {
            ds.addRowData(newRowData);
            
        } else {
            
            if (rowCount > 0 && rowIndex == -1) {
                //ds.insertRowData(ds.getRowCount(), true, newRowData);
                ds.insertRowData(0, false, newRowData);
                
            } else {
                //alert("rowIndex : " + rowIndex);
                var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
                
                for (; i < rowCount; i++) {
                    if (ds.getRow(i).getValue("CMMNS_CD_LEVELA_NO") <= CMMNS_CD_LEVELA_NO) {
                        break;
                    }
                }
                
                //alert("i : " + i + ", rowCount : " + rowCount);
                
                //ds.insertRowData(i, i <= rowCount - 1 ? false : true, newRowData);
                //console.log("i", i, "rowCount", rowCount, "rowIndex", rowIndex);
                ds.insertRowData(i + (rowIndex + 1 == rowCount ? 1 : 0), i == rowIndex ? true : false, newRowData);
            }
        }
    
        ds.commit();
        
        app.lookup("dvCommonCode").refresh();
        
        util.Control.redraw(app, ["grd2"]);
        
        //console.log("ds", ds.getRowDataRanged());
        //console.log("dv", app.lookup("dvCommonCode").getRowDataRanged());
        
        //var rows = ds.getRowDataRanged();
        //console.log("rows", rows);
        
    //});
}


/*
 * "하위" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCode");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd2");
    
    //ds.addRow();
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var selectedRow = grd.getSelectedRow();
    
    var CMMNS_CD_LEVELA_NO = Number(selectedRow.getValue("CMMNS_CD_LEVELA_NO")) + 1;
    var upMenuId = selectedRow.getValue("CMMNS_CD_ID");
    //var topMenuId = selectedRow.getValue("topMenuId") == null ? selectedRow.getValue("CMMNS_CD_ID") : selectedRow.getValue("topMenuId");
    
    //alert("CMMNS_CD_LEVELA_NO : " + CMMNS_CD_LEVELA_NO);
    
    util.Submit.send(app, "subMaxCodeId", function(){
        
        var dmMaxMenuId = app.lookup("dmMaxCodeId");
        var maxMenuId = dmMaxMenuId.getValue("maxCodeId");
        
        //console.log("maxMenuId", maxMenuId);
        
        var newRowData = {
            //"CMMNS_CD_ID": Number(maxMenuId),
            "CMMNS_CD_ID": "", 
            "CMMNS_CD_NM": "", 
            "UP_CMMNS_CD_ID": upMenuId,
            "CMMNS_CD_DSCRP_CN": "",
            "CMMNS_CD_LEVELA_NO": CMMNS_CD_LEVELA_NO
        };
        
        //alert(rowIndex);
        //console.log(typeof ds.getFilterExpr() + ", " + ds.getFilterExpr());
        //if (typeof ds.getFilterExpr() == "object") {
           //ds.insertRowData(rowIndex + 1, true, newRowData); 
        //} else {
           ds.insertRowData(rowIndex, true, newRowData);
        //}
    
        ds.commit();
        
        //var rows = ds.getRowDataRanged();
        //console.log("rows", rows);
        
        app.lookup("dvCommonCode").refresh();
        
        util.Control.redraw(app, ["grd2"]);
    });
    
}


/*
 * "삭제" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCode");
    
    var dv = app.lookup("dvCommonCode");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd2");
    
    var rowCount = ds.getRowCount();
    
    //console.log("rowCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    var dsDeletedMenuId = app.lookup("dsDeletedCodeId");
    
    //console.log("rowIndex", rowIndex);
    
    if (rowIndex == -1) {
        return;
    }

    var prevRow = null;
    if (rowIndex - 1 >= 0) {
        prevRow = ds.getRow(rowIndex - 1);
    }
    
    var nextRow = null;
    if (rowIndex + 1 < rowCount) {
        nextRow = ds.getRow(rowIndex + 1);
    }

    if (hasChildren(ds, rowIndex, rowCount)) {
        
        var row = ds.getRow(rowIndex);
        var currLevel = row.getValue("CMMNS_CD_LEVELA_NO");
        
        var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");

        //console.log("delete nextIdx", nextIdx);
        
        if (nextIdx == ds.getRowCount()) {
            
            var findRows = ds.findAllRow("CMMNS_CD_LEVELA_NO <= " + row.getValue("CMMNS_CD_LEVELA_NO"));
            
            if (findRows[findRows.length - 1].getIndex() == rowIndex) {
                nextIdx = ds.getRowCount();
            } else {
                return;
            }
        }
        
        for (var i = nextIdx - 1; i >= rowIndex; i--) {
            //console.log("deleteIdx 1", i);
            dsDeletedMenuId.addRowData({"CMMNS_CD_ID" : ds.getRow(i).getValue("CMMNS_CD_ID")});
            ds.deleteRow(i);
            dv.deleteRow(i);
        }

        ds.commit();
        dv.commit();
                
    } else {
        dsDeletedMenuId.addRowData({"CMMNS_CD_ID" : ds.getRow(rowIndex).getValue("CMMNS_CD_ID")});
        //console.log("deleteIdx 2", rowIndex);
        ds.deleteRow(rowIndex);
        dv.deleteRow(rowIndex);
        
        ds.commit();
        dv.commit();
    }
    
    dv.refresh();
    
    util.Control.redraw(app, ["grd2"]);
}

function hasChildren(ds, rowIndex, rowCount) {

    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("CMMNS_CD_LEVELA_NO");
    
    // 다음 row 가 존재하면서
    if (rowIndex + 1 < rowCount) {
        
        // 다음 row level 이 더 클 때
        var nextRow = ds.getRow(rowIndex + 1);
        var nextLevel = nextRow.getValue("CMMNS_CD_LEVELA_NO");
        
        if (currLevel < nextLevel) {
            return true;
        }
    }
    
    return false;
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
    
    for (var i=0; i < findRows.length; i++) {
        if (rowIndex > findRows[i].getIndex()) {
            prevIdx = findRows[i].getIndex();
        } else {
            //if (rowIndex == prevIdx) {
                //return -1;
            //} else {
                if (i == 0) {
                    return -1;
                } else if (findRows[i - 1].getValue("CMMNS_CD_LEVELA_NO") < currRow.getValue("CMMNS_CD_LEVELA_NO")) {
                    return -1;
                } else {
                    return prevIdx;
                }
            //}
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
 * "저장" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn6 = e.control;
    
    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCode");
    
    // /** @type cpr.data.DataSet */ 
    //var dsSaveMenu = app.getAppProperty("dsSaveMenu");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd2");
    
    /** @type cpr.controls.ComboBox */ 
    //var cmb = app.lookup("cmb");
    
    //var targetDS = app.lookup("dsCommonCode");
    
    //targetDS.clear();

    //ds.commit();
    //ds.clearFilter();   
    
    //cmb.value = 0;
    
    //ds.copyToDataSet(targetDS);
    //ds.clearFilter();
    
    var ds = app.lookup("dsCommonCode");
    var arr = new Array();
    for (var i=0; i < ds.getRowCount(); i++) {
        var codeId = ds.getRow(i).getValue("CMMNS_CD_ID");
        if (codeId == null || codeId == "") {
            alert("'" + ds.getRow(i).getValue("CMMNS_CD_NM") + "' 코드의 ID 가 없습니다.");
            return;
        }
        if (codeId.indexOf(" ") > -1) {
            alert("코드 ID 에 공백은 불가합니다.");
            return;
        }
        if (arr.indexOf(codeId) > -1) {
            alert("'" + codeId + "' 코드 ID 가 중복됩니다.");
            return;
        } else {
            arr.push(codeId);
        }
    }
    
    
    util.Submit.send(app, "subCheckCodeIdDuplicate", function(){
        
        var dmCheckCodeIdDuplicate = app.lookup("dmCheckCodeIdDuplicate");
        var duplicateCount = Number(dmCheckCodeIdDuplicate.getValue("duplicateCount"));
        
        if (duplicateCount > 0) {
            alert("코드 ID 가 중복됩니다.");
            return;
        }
        
        util.Submit.send(app, "subSaveCode", function(pbSuccess) {
            
            if (pbSuccess) {
                util.Submit.send(app, "subCode", function(){
                    
                    //ds.clear();
                    
                    //targetDS.copyToDataSet(ds);
                    
                    //ds.commit();
                    
                    alert("저장되었습니다.");
                    
                    //cmb.value = 0;
                    
                    var dsCommonCodeValue = app.lookup("dsCommonCodeValue");
                    dsCommonCodeValue.clear();
                    
                    var dmCodeId = app.lookup("dmCodeId");
                    dmCodeId.setValue("codeId", "");
                
                    var ipb8 = app.lookup("ipb8");
                    ipb8.value = "";
                    
                    var ipb9 = app.lookup("ipb9");
                    ipb9.value = "";
                    
                    var ipb1 = app.lookup("ipb1");
                    ipb1.value = "";
                    
                    var dmCodeDesc = app.lookup("dmCodeDesc");
                    dmCodeDesc.setValue("codeDesc", "");
                    dmCodeDesc.setValue("add1Desc", "");
                    dmCodeDesc.setValue("add2Desc", "");
                    dmCodeDesc.setValue("add3Desc", "");
                    dmCodeDesc.setValue("add4Desc", "");
                    dmCodeDesc.setValue("add5Desc", "");
                });
            }
        });
    });
}


/**
 * 메시지 목록데이터를 조회한다.
 * @param {String} psStatus 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    util.Submit.send(app, "subCode", function(pbSuccess) {
        if (pbSuccess) {
            
            if (psStatus == "save") {
                util.Msg.notify(app, "INF-M005");
            } else {
                util.Msg.notify(app, "INF-M001");
            }
            
            util.Control.redraw(app, ["btn1", "btn2", "btn3", "btn6", "btn7", "btn9", "btn10", "btn11", "btn12"]);
        }
        
        var cmb1 = app.lookup("cmb1");
        if (cmb1.value == null) {
            cmb1.selectItem(0);
        }
    });
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    doList();

    var cbx1 = app.lookup("cbx1");
    cbx1.style.addClass("cl-nodatamsg");
    
    var grd1 = app.lookup("grd1");
    grd1.resizableColumns = "all";
}


/*
 * "신규" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;

    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCodeValue");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    //ds.addRow();
    var rowIndex = grd.getSelectedRowIndex();
    
    //if (rowCount > 0 && rowIndex == -1) {
        //return;
    //}
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    var codeId = dmCodeDesc.getValue("codeId");
    
    if (codeId == null || codeId == "") {
        alert("코드명을 더블 클릭해주시기 바랍니다.");
        return;
    }
    
    //util.Submit.send(app, "subMaxCodeValueId", function(){
        
        //var dmMaxMenuValueId = app.lookup("dmMaxCodeValueId");
        //var maxMenuValueId = dmMaxMenuValueId.getValue("maxCodeValueId");
        
        //console.log("maxCodeId", maxMenuId);

        var grd2 = app.lookup("grd2");
        
        var newRowData = {
            //"CODE_VALUE_ID": Number(maxMenuValueId),
            "CMMNS_CD_ID": codeId,
            "CMMNS_CD_VALUE": "",
            "CMMNS_CD_VALUE_NM": "",
            "ADDTNG_MNG_VALUE1": "",
            "ADDTNG_MNG_VALUE2": "",
            "ADDTNG_MNG_VALUE3": "",
            "ADDTNG_MNG_VALUE4": "",
            "ADDTNG_MNG_VALUE5": "",
            "USE_YN": "Y",
            "SRTNG_SQNCE": 0
        };
        
        if (rowCount == 0) {
            ds.addRowData(newRowData);
        } else {
            
            if (rowIndex == -1) {
                ds.insertRowData(ds.getRowCount(), true, newRowData);
            } else {
                //alert("rowIndex : " + rowIndex);
                var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
                
                //for (; i < rowCount; i++) {
                    //if (ds.getRow(i).getValue("CMMNS_CD_LEVELA_NO") <= CMMNS_CD_LEVELA_NO) {
                        //break;
                    //}
                //}
                
                //alert("i : " + i + ", rowCount : " + rowCount);
                
                //ds.insertRowData(i, i <= rowCount - 1 ? false : true, newRowData);
                //console.log("i", i, "rowCount", rowCount, "rowIndex", rowIndex);
                ds.insertRowData(i + (rowIndex + 1 == rowCount ? 1 : 0), i == rowIndex ? true : false, newRowData);
            }
        }
    
        ds.commit();
        
        setValueListOrder();
        
        //var rows = ds.getRowDataRanged();
        //console.log("rows", rows);
    //});
}


function setValueListOrder() {
    var ds = app.lookup("dsCommonCodeValue");
    var rowCount = ds.getRowCount();
    for (var i=0; i < rowCount; i++) {
        ds.setValue(i, "SRTNG_SQNCE", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    ds.commit();
}

function setCodeListOrder() {
    var ds = app.lookup("dsCommonCode");
    var rowCount = ds.getRowCount();
    for (var i=0; i < rowCount; i++) {
        ds.setValue(i, "SRTNG_SQNCE", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    ds.commit();
}


/*
 * "저장" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn12 = e.control;

    //var dmCodeId = app.lookup("dmCodeId");
    //var codeId = dmCodeId.getValue("codeId");
    
    //var dmCodeDesc = app.lookup("dmCodeDesc");
    //var codeDesc = dmCodeDesc.getValue("codeDesc");

    //var ipb1 = app.lookup("ipb1");
    //var ipb1Val = ipb1.value;

    //alert("codeId : " + codeId + ", codeDesc : " + codeDesc + ", ipb1Val : " + ipb1Val);
    
    util.Submit.send(app, "subSaveCode", function(pbSuccess1) {
        if (pbSuccess1) {
            
            util.Submit.send(app, "subSaveCodeValue", function(pbSuccess2){
                if (pbSuccess2) {
                //util.Submit.send(app, "subCode", function(){
                    alert("저장되었습니다.");
                    
                    var dsCommonCodeValue = app.lookup("dsCommonCodeValue");
                    dsCommonCodeValue.commit();
                    
                    var dsCommonCode = app.lookup("dsCommonCode");
                    dsCommonCode.commit();
                    
                    util.Submit.send(app, "subCode", function(){});
                    
                //});
                }
            });
        }
    });
        
}


/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd2RowDblclick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grd2 = e.control;
    
    var dsCommonCodeValue = app.lookup("dsCommonCodeValue");
    dsCommonCodeValue.clear();
    
    var dmCodeId = app.lookup("dmCodeId");
    dmCodeId.setValue("codeId", grd2.getSelectedRow().getValue("CMMNS_CD_ID"));

    var ipb8 = app.lookup("ipb8");
    ipb8.value = grd2.getSelectedRow().getValue("CMMNS_CD_ID");
    
    var ipb9 = app.lookup("ipb9");
    ipb9.value = grd2.getSelectedRow().getValue("CMMNS_CD_NM");
    
    
    var codeId = grd2.getDataRow(grd2.getSelectedRowIndex()).getValue("CMMNS_CD_ID");
    var codeDesc = grd2.getDataRow(grd2.getSelectedRowIndex()).getValue("CMMNS_CD_DSCRP_CN");
    var add1Desc = grd2.getDataRow(grd2.getSelectedRowIndex()).getValue("ADDTNG_MNG_VALUE_NM1");
    var add2Desc = grd2.getDataRow(grd2.getSelectedRowIndex()).getValue("ADDTNG_MNG_VALUE_NM2");
    var add3Desc = grd2.getDataRow(grd2.getSelectedRowIndex()).getValue("ADDTNG_MNG_VALUE_NM3");
    var add4Desc = grd2.getDataRow(grd2.getSelectedRowIndex()).getValue("ADDTNG_MNG_VALUE_NM4");
    var add5Desc = grd2.getDataRow(grd2.getSelectedRowIndex()).getValue("ADDTNG_MNG_VALUE_NM5");
     
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("codeId", codeId);
    dmCodeDesc.setValue("codeDesc", codeDesc);
    dmCodeDesc.setValue("add1Desc", add1Desc);
    dmCodeDesc.setValue("add2Desc", add2Desc);
    dmCodeDesc.setValue("add3Desc", add3Desc);
    dmCodeDesc.setValue("add4Desc", add4Desc);
    dmCodeDesc.setValue("add5Desc", add5Desc);
    //var codeDesc = dmCodeDesc.getValue("codeDesc");

    var ipb1 = app.lookup("ipb1");
    ipb1.value = codeDesc;
    //var ipb1Val = ipb1.value;
        
    util.Submit.send(app, "subCodeValue", function(){
        //util.Submit.send(app, "subCode", function(){
            //alert("저장되었습니다.");
        //});
    });
}


/*
 * "시스템 관리" 아웃풋(opt5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt5Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Output
     */
    var opt5 = e.control;
    
    //var orgCode = ""; //dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("ORG_CODE");
    var grd2 = app.lookup("grd2");
    if (grd2.getSelectedRow() == null) {
        alert("코드명을 선택해주시기 바랍니다.");
        return;
    }
    var codeId = grd2.getSelectedRow().getValue("CMMNS_CD_ID");
    var codeName = grd2.getSelectedRow().getValue("CMMNS_CD_NM");
    
    util.Dialog.open(app, "app/sys/CommonCodeSystem", "공통 코드 시스템 관리", 435, 600, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        //util.Submit.send(app, "subOrganization", function(){});
        
    }, {"codeId" : codeId, "codeName" : codeName});
    
}


/*
 * "삭제" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn9 = e.control;
    
    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCodeValue");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    //console.log("rowCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    var dsDeletedMenuId = app.lookup("dsDeletedCodeValueId");
    
    //console.log("rowIndex", rowIndex);
    
    if (rowIndex == -1) {
        return;
    }

    dsDeletedMenuId.addRowData({"CODE_VALUE_ID" : ds.getRow(rowIndex).getValue("CODE_VALUE_ID")});
    ds.deleteRow(rowIndex);
    ds.commit();
}


/*
 * "위로" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCode");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd2");
    
    var rowCount = ds.getRowCount();
    
    //console.log("rowCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    //console.log("rowIndex", rowIndex);
    
    if (rowIndex == -1) {
        return;
    }

    var prevRow = null;
    if (rowIndex - 1 >= 0) {
        //prevRow = ds.getRow(rowIndex - 1);
        prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    }
    
    //var nextRow = null;
    //if (rowIndex + 1 < rowCount) {
        //nextRow = ds.getRow(rowIndex + 1);
        //nextRow = ds.getRow(nextRowIndexSameLevel(ds, rowIndex));
    //}

    if (hasChildren(ds, rowIndex, rowCount)) {
        
        var row = ds.getRow(rowIndex);
        var currLevel = row.getValue("CMMNS_CD_LEVELA_NO");
        
        var selectedRows = Array();
        var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");
        var prevIdx = prevRowIndexSameLevel(ds, rowIndex);

        if (prevIdx == -1) {
            return;
        }
        
        //console.log("rowIndex", rowIndex, "nextIdx", nextIdx, "prevIdx", prevIdx);
        
        for (var i = nextIdx - 1; i >= rowIndex; i--) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i=0; i < selectedRows.length; i++) {
            ds.insertRowData(prevIdx + i, false, selectedRows[selectedRows.length - i - 1]);
        }

        for (var i=0; i < selectedRows.length; i++) {
            //console.log("deleteIdx", rowIndex + selectedRows.length + i);
            ds.deleteRow(rowIndex + selectedRows.length + i);
        }

        ds.commit();

        grd.selectRows([prevIdx]);
        
        //console.log("selectedRows", selectedRows);
        
    } else {
    
        var row = ds.getRow(rowIndex);
        
        var selectedRows = Array();
        var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");
        var prevIdx = prevRowIndexSameLevel(ds, rowIndex);
        
        //console.log("prevRow menuLvl", prevRow.getValue("menuLvl").toString());
        //console.log("row menuLvl", row.getValue("menuLvl").toString());
        //console.log(prevRow.getValue("menuLvl") == row.getValue("menuLvl"));
        
        if (prevRow != null && prevRow.getValue("CMMNS_CD_LEVELA_NO").toString() == row.getValue("CMMNS_CD_LEVELA_NO").toString()) {
            
            //console.log(row.getRowData());
            var newRowData = row.getRowData();
            //var newRowData = {
                //"CMMNS_CD_ID" : row.getValue("CMMNS_CD_ID"),
                //"CMMNS_CD_NM" : row.getValue("CMMNS_CD_NM").toString(),
                //"UP_CMMNS_CD_ID" : row.getValue("UP_CMMNS_CD_ID"),
                //"CMMNS_CD_DSCRP_CN" : row.getValue("CMMNS_CD_DSCRP_CN").toString(),
                //"CMMNS_CD_LEVELA_NO" : row.getValue("CMMNS_CD_LEVELA_NO"),
                //"SRTNG_SQNCE" : row.getValue("SRTNG_SQNCE")
            //};
        
            for (var i = nextIdx - 1; i >= rowIndex; i--) {
                selectedRows.push(ds.getRow(i).getRowData());
            }
            
            for (var i=0; i < selectedRows.length; i++) {
                ds.insertRowData(prevIdx + i, false, selectedRows[selectedRows.length - i - 1]);
            }
    
            for (var i=0; i < selectedRows.length; i++) {
                //console.log("deleteIdx", rowIndex + selectedRows.length + i);
                ds.deleteRow(rowIndex + selectedRows.length + i);
            }
                    
            // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
            //ds.insertRowData(rowIndex - 1, false, newRowData);
            //ds.deleteRow(rowIndex + 1);
            ds.commit();
            
            grd.selectRows([prevIdx]);
        }
    }
}



/*
 * "아래로" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    
    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCode");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd2");
    
    var rowCount = ds.getRowCount();
    
    //console.log("rowCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    //console.log("rowIndex", rowIndex);
    
    if (rowIndex == -1) {
        return;
    }

    //var prevRow = null;
    //if (rowIndex - 1 >= 0) {
        //prevRow = ds.getRow(rowIndex - 1);
        //prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    //}

    var nextRow = null;
    if (rowIndex + 1 < rowCount) {
        //nextRow = ds.getRow(rowIndex + 1);
        nextRow = ds.getRow(nextRowIndexSameLevel(ds, rowIndex));
    }

    if (hasChildren(ds, rowIndex, rowCount)) {
        
        var row = ds.getRow(rowIndex);
        var currLevel = row.getValue("CMMNS_CD_LEVELA_NO");
        
        var selectedRows = Array();
        var nextIdx = nextRowIndexSameLevel(ds, rowIndex);
        var nextIdx2 = nextIdx == ds.getRowCount() ? ds.getRowCount() - 1 : nextRowIndexSameLevel(ds, nextIdx, "small");
        //var prevIdx = prevRowIndexSameLevel(ds, rowIndex);

        //console.log("rowIndex", rowIndex, "nextIdx", nextIdx, "prevIdx", prevIdx, "nextIdx2", nextIdx2);
        
        if (nextIdx == ds.getRowCount()) {
            return;
        }

        for (var i = rowIndex; i < nextIdx; i++) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i=0; i < selectedRows.length; i++) {
            ds.insertRowData(nextIdx2 + i, false, selectedRows[i]);
        }

        for (var i=0; i < selectedRows.length; i++) {
            //console.log("deleteIdx", rowIndex + i);
            ds.deleteRow(rowIndex + i);
        }

        ds.commit();
                
        grd.selectRows([rowIndex + nextIdx2 - nextIdx]);
        
        //console.log("selectedRows", selectedRows);
        
    } else {
    
        var row = ds.getRow(rowIndex);

        var selectedRows = Array();
        var nextIdx = nextRowIndexSameLevel(ds, rowIndex);
        var nextIdx2 = nextIdx == ds.getRowCount() ? ds.getRowCount() - 1 : nextRowIndexSameLevel(ds, nextIdx, "small");
        //var prevIdx = prevRowIndexSameLevel(ds, rowIndex);
    
        if (nextRow != null && nextRow.getValue("CMMNS_CD_LEVELA_NO").toString() == row.getValue("CMMNS_CD_LEVELA_NO").toString()) {
            
            var newRowData = row.getRowData();
            
            //var newRowData = {
                //"CMMNS_CD_ID" : row.getValue("CMMNS_CD_ID"),
                //"CMMNS_CD_NM" : row.getValue("CMMNS_CD_NM").toString(),
                //"UP_CMMNS_CD_ID" : row.getValue("UP_CMMNS_CD_ID"),
                //"CMMNS_CD_DSCRP_CN" : row.getValue("CMMNS_CD_DSCRP_CN").toString(),
                //"CMMNS_CD_LEVELA_NO" : row.getValue("CMMNS_CD_LEVELA_NO"),
                //"SRTNG_SQNCE" : row.getValue("SRTNG_SQNCE")
            //};
                    
            // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
            //ds.insertRowData(rowIndex - 1, false, newRowData);
            //ds.deleteRow(rowIndex + 1);
            //ds.commit();

            if (nextIdx == ds.getRowCount()) {
                return;
            }
    
            for (var i = rowIndex; i < nextIdx; i++) {
                selectedRows.push(ds.getRow(i).getRowData());
            }
            
            for (var i=0; i < selectedRows.length; i++) {
                ds.insertRowData(nextIdx2 + i, false, selectedRows[i]);
            }
    
            for (var i=0; i < selectedRows.length; i++) {
                //console.log("deleteIdx", rowIndex + i);
                ds.deleteRow(rowIndex + i);
            }

            //ds.insertRowData(rowIndex + 1, true, newRowData);
            //ds.deleteRow(rowIndex);
            ds.commit();
            
            grd.selectRows([rowIndex + nextIdx2 - nextIdx]);
        }
    }
}



/*
 * "위로" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn10 = e.control;

    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCodeValue");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    //console.log("rowCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    //console.log("rowIndex", rowIndex);
    
    if (rowIndex == -1) {
        return;
    }

    var prevRow = null;
    if (rowIndex - 1 >= 0) {
        //prevRow = ds.getRow(rowIndex - 1);
        prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    }
    
    //var nextRow = null;
    //if (rowIndex + 1 < rowCount) {
        //nextRow = ds.getRow(rowIndex + 1);
        //nextRow = ds.getRow(nextRowIndexSameLevel(ds, rowIndex));
    //}

    
    var row = ds.getRow(rowIndex);
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");
    var prevIdx = prevRowIndexSameLevel(ds, rowIndex);
    
    //console.log("prevRow menuLvl", prevRow.getValue("menuLvl").toString());
    //console.log("row menuLvl", row.getValue("menuLvl").toString());
    //console.log(prevRow.getValue("menuLvl") == row.getValue("menuLvl"));
    
    //if (prevRow != null && prevRow.getValue("CMMNS_CD_LEVELA_NO").toString() == row.getValue("CMMNS_CD_LEVELA_NO").toString()) {
    if (prevRow != null) {
        
        //console.log(row.getRowData());
        
        var newRowData = row.getRowData();
        
        //var newRowData = {
            //"CODE_VALUE_ID" : row.getValue("CODE_VALUE_ID"),
            //"CMMNS_CD_ID" : row.getValue("CMMNS_CD_ID"),
            //"CMMNS_CD_VALUE" : row.getValue("CMMNS_CD_VALUE").toString(),
            //"CMMNS_CD_VALUE_NM" : row.getValue("CMMNS_CD_VALUE_NM").toString(),
            //"ADDTNG_MNG_VALUE1" : row.getValue("ADDTNG_MNG_VALUE1").toString(),
            //"ADDTNG_MNG_VALUE2" : row.getValue("ADDTNG_MNG_VALUE2").toString(),
            //"ADDTNG_MNG_VALUE3" : row.getValue("ADDTNG_MNG_VALUE3").toString(),
            //"ADDTNG_MNG_VALUE4" : row.getValue("ADDTNG_MNG_VALUE4").toString(),
            //"ADDTNG_MNG_VALUE5" : row.getValue("ADDTNG_MNG_VALUE5").toString(),
            //"USE_YN" : row.getValue("USE_YN").toString(),
            //"SRTNG_SQNCE" : row.getValue("SRTNG_SQNCE"),
            //"CMMNS_CD_LEVELA_NO" : row.getValue("CMMNS_CD_LEVELA_NO")
        //};
    
        for (var i = nextIdx - 1; i >= rowIndex; i--) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i=0; i < selectedRows.length; i++) {
            ds.insertRowData(prevIdx + i, false, selectedRows[selectedRows.length - i - 1]);
        }

        for (var i=0; i < selectedRows.length; i++) {
            //console.log("deleteIdx", rowIndex + selectedRows.length + i);
            ds.deleteRow(rowIndex + selectedRows.length + i);
        }
                
        // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
        //ds.insertRowData(rowIndex - 1, false, newRowData);
        //ds.deleteRow(rowIndex + 1);
        ds.commit();
        
        grd.selectRows([prevIdx]);
    }
}


/*
 * "아래로" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn11 = e.control;

    /** @type cpr.data.DataSet */ 
    var ds = app.lookup("dsCommonCodeValue");
    
    /** @type cpr.controls.Grid */ 
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    //console.log("rowCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    //console.log("rowIndex", rowIndex);
    
    if (rowIndex == -1) {
        return;
    }

    //var prevRow = null;
    //if (rowIndex - 1 >= 0) {
        //prevRow = ds.getRow(rowIndex - 1);
        //prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    //}

    var nextRow = null;
    if (rowIndex + 1 < rowCount) {
        //nextRow = ds.getRow(rowIndex + 1);
        nextRow = ds.getRow(nextRowIndexSameLevel(ds, rowIndex));
    }


    var row = ds.getRow(rowIndex);

    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex);
    var nextIdx2 = nextIdx == ds.getRowCount() ? ds.getRowCount() - 1 : nextRowIndexSameLevel(ds, nextIdx, "small");
    //var prevIdx = prevRowIndexSameLevel(ds, rowIndex);

    //if (nextRow != null && nextRow.getValue("CMMNS_CD_LEVELA_NO").toString() == row.getValue("CMMNS_CD_LEVELA_NO").toString()) {
    if (nextRow != null) {
        
        var newRowData = row.getRowData();
        
        //var newRowData = {
            //"CODE_VALUE_ID" : row.getValue("CODE_VALUE_ID"),
            //"CMMNS_CD_ID" : row.getValue("CMMNS_CD_ID"),
            //"CMMNS_CD_VALUE" : row.getValue("CMMNS_CD_VALUE").toString(),
            //"CMMNS_CD_VALUE_NM" : row.getValue("CMMNS_CD_VALUE_NM").toString(),
            //"ADDTNG_MNG_VALUE1" : row.getValue("ADDTNG_MNG_VALUE1").toString(),
            //"ADDTNG_MNG_VALUE2" : row.getValue("ADDTNG_MNG_VALUE2").toString(),
            //"ADDTNG_MNG_VALUE3" : row.getValue("ADDTNG_MNG_VALUE3").toString(),
            //"ADDTNG_MNG_VALUE4" : row.getValue("ADDTNG_MNG_VALUE4").toString(),
            //"ADDTNG_MNG_VALUE5" : row.getValue("ADDTNG_MNG_VALUE5").toString(),
            //"USE_YN" : row.getValue("USE_YN").toString(),
            //"SRTNG_SQNCE" : row.getValue("SRTNG_SQNCE"),
            //"CMMNS_CD_LEVELA_NO" : row.getValue("CMMNS_CD_LEVELA_NO")
        //};
                
        // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
        //ds.insertRowData(rowIndex - 1, false, newRowData);
        //ds.deleteRow(rowIndex + 1);
        //ds.commit();

        if (nextIdx == ds.getRowCount()) {
            return;
        }

        for (var i = rowIndex; i < nextIdx; i++) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i=0; i < selectedRows.length; i++) {
            ds.insertRowData(nextIdx2 + i, false, selectedRows[i]);
        }

        for (var i=0; i < selectedRows.length; i++) {
            //console.log("deleteIdx", rowIndex + i);
            ds.deleteRow(rowIndex + i);
        }

        //ds.insertRowData(rowIndex + 1, true, newRowData);
        //ds.deleteRow(rowIndex);
        ds.commit();
        
        grd.selectRows([rowIndex + nextIdx2 - nextIdx]);
    }
        
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    
    var dmMenuId = app.lookup("dmMenuId");
    dmMenuId.setValue("menuId", cmb1.value);
    
    var dsCommonCodeValue = app.lookup("dsCommonCodeValue");
    dsCommonCodeValue.clear();
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("codeId", "");
    dmCodeDesc.setValue("codeDesc", "");
    dmCodeDesc.setValue("add1Desc", "");
    dmCodeDesc.setValue("add2Desc", "");
    dmCodeDesc.setValue("add3Desc", "");
    dmCodeDesc.setValue("add4Desc", "");
    dmCodeDesc.setValue("add5Desc", "");

    var ipb1 = app.lookup("ipb1");
    ipb1.value = "";
    
    var ipb8 = app.lookup("ipb8");
    ipb8.value = "";
    
    var ipb9 = app.lookup("ipb9");
    ipb9.value = "";
    
    app.lookup("ipb17").value = "";
    app.lookup("ipb18").value = "";
    app.lookup("dvCommonCode").clearFilter();
    
    //console.log("cmb1.value", cmb1.value);
    
    if (cmb1.value != null && cmb1.value != "") {
        app.lookup("dvCommonCode").setFilter("UNT_SYS_SE_CD == '" + cmb1.value + "'");
    }
    //doList();
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb1Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb1 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("codeDesc", ipb1.value);
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb1Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb1 = e.control;

    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("codeDesc", ipb1.value);    
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb12Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb12 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add1Desc", ipb12.value);
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb12Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb12 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add1Desc", ipb12.value);
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb13Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb13 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add2Desc", ipb13.value);
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb13Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb13 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add2Desc", ipb13.value);
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb14Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb14 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add3Desc", ipb14.value);
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb14Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb14 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add3Desc", ipb14.value);
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb15Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb15 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add4Desc", ipb15.value);
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb15Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb15 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add4Desc", ipb15.value);
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb16Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb16 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add5Desc", ipb16.value);
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb16Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb16 = e.control;
    
    var dmCodeDesc = app.lookup("dmCodeDesc");
    dmCodeDesc.setValue("add5Desc", ipb16.value);
}


function filterDsCommonCode() {
    
    var dvCommonCode = app.lookup("dvCommonCode");
    
    var ipb17 = app.lookup("ipb17");
    var ipb18 = app.lookup("ipb18");
    var filterStr = dvCommonCode.getFilter();
    //console.log("filterStr", filterStr);
    var arrTmp = filterStr.split(" and ");
    for (var i=0; i < arrTmp.length; i++) {
        if (arrTmp[i].substring(0, 11) == "CMMNS_CD_ID") {
            continue;
        } else if (arrTmp[i].substring(0, 11) == "CMMNS_CD_NM") {
            continue;
        } else {
            filterStr = arrTmp[i];
        }
    }
    //if (ipb5.displayText != null && ipb5.displayText.trim() != "") {
        
    //}
    //console.log("ipb17", ipb17.value);
    //console.log("ipb17", ipb17.displayText);
    //console.log("ipb18", ipb18.value);
    
    
    if (ipb17.displayText != null && ipb17.displayText != "") {
        if (filterStr == "") {
            filterStr = "CMMNS_CD_ID *= '" + ipb17.displayText + "'";
        } else {
            filterStr += " and CMMNS_CD_ID *= '" + ipb17.displayText + "'";
        }
    }
    
    if (ipb18.displayText != null && ipb18.displayText != "") {
        if (filterStr == "") {
            filterStr = "CMMNS_CD_NM *= '" + ipb18.displayText + "'";
        } else {
            filterStr += " and CMMNS_CD_NM *= '" + ipb18.displayText + "'";
        }
    }
    
    //console.log("filterStr", filterStr);
    if (filterStr == "") {
        dvCommonCode.clearFilter();
    } else {
        dvCommonCode.setFilter(filterStr);
    }
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb17Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb17 = e.control;
    
    filterDsCommonCode();
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb18Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb18 = e.control;
    
    filterDsCommonCode();
}


/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb11Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb11 = e.control;
    
    var dsCommonCode = app.lookup("dsCommonCode");
    
    var ori = "";
    var count = 0;
    
    //console.log("1", dsCommonCode.getRowDataRanged());
    
    for (var i=0; i < dsCommonCode.getRowCount(); i++) {
        var rowData = dsCommonCode.getRowData(i);
        if (rowData["CMMNS_CD_ID"] == ipb11.value) {
            ori = rowData["CMMNS_CD_ID_ORI"];
            //console.log("ori", ori);
            count++;
        }
    }
    
    if (count == 1) {
        for (var i=0; i < dsCommonCode.getRowCount(); i++) {
            var rowData = dsCommonCode.getRowData(i);
            if (rowData["UP_CMMNS_CD_ID"] == ori) {
                dsCommonCode.setValue(i, "UP_CMMNS_CD_ID", ipb11.value);
            }
        }
    }
    
    dsCommonCode.commit();
    
    //console.log("2", dsCommonCode.getRowDataRanged());
}
