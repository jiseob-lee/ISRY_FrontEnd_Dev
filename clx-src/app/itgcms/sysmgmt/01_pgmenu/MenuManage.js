/************************************************
 * MenuManage.js
 * Created at 2021. 11. 2. 오전 10:48:38.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();


/**
 * 메시지 목록데이터를 조회한다.
 * @param {String} psStatus 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    util.Submit.send(app, "subMenu", function(pbSuccess){
        if (pbSuccess) {
            
            if(psStatus == "save"){
                util.Msg.notify(app, "INF-M005");
            } else {
                util.Msg.notify(app, "INF-M001");
            }
            
            //util.Control.redraw(app, ["grpSearchConts"]);
            util.Control.redraw(app, ["grpSearchBtn", "comGridTitle1"]);
        }
    });
}



/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
     util.Auth.setBtnUseAuth(app, ["btn2", "btn3"], ["btn5", "btn6", "btn7"], "btn4", "btnSave");
     
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
		
	doList();
	
	cpr.core.ResourceLoader.loadScript("app/itgcms/sysmgmt/19_html2canvas/html2canvas.min.js").then(function(input){});
}


/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd2SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd2 = e.control;
	
	var selectedRow = grd2.getSelectedRow();
	
	var grdValue = selectedRow.getValue("MENU_NO");
	
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb2 = e.control;

	var grd2 = app.lookup("grdList");
	
	if (cmb2.value == 0) {
		grd2.clearFilter();
	} else {
		grd2.filter("TOP_MENU_ID == '" + cmb2.value + "' or MENU_NO == '" + cmb2.value + "'");
	}
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd2CellClick(/* cpr.events.CGridMouseEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd2 = e.control;
	
	if (e.cellIndex == 11) {
		if (grd2.getCellValue(grd2.getSelectedRowIndex(), e.cellIndex) == "Y") {
			grd2.setCellValue(grd2.getSelectedRowIndex(), e.cellIndex, "N");
		} else {
			grd2.setCellValue(grd2.getSelectedRowIndex(), e.cellIndex, "Y");
		}
	}
		
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
   doList();
}


/*
 * "신규" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    ///** @type cpr.data.DataSet */ 
    //var ds = app.getAppProperty("ds");
    var ds = app.lookup("dsMenuList");
    
    ///** @type cpr.controls.Grid */ 
    //var grd = app.getAppProperty("grd");
    var grd = app.lookup("grdList");
    
    var rowCount = ds.getRowCount();
    
    //ds.addRow();
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowCount > 0 && rowIndex == -1) {
        return;
    }
    
    var menuLvl = 1;
    var upMenuId = 1;
    var topMenuId = 1;
    
    if (rowCount > 0) {
        
        var selectedRow = grd.getSelectedRow();
        
        menuLvl = Number(selectedRow.getValue("MENU_LEVELA_NO"));
        upMenuId = selectedRow.getValue("MENU_LEVELA_NO") == 1 ? -1 : 0;
        //topMenuId = selectedRow.getValue("TOP_MENU_ID") == null ? selectedRow.getValue("MENU_NO") : selectedRow.getValue("TOP_MENU_ID");
        
        if (upMenuId == 0) {
            for (var i = rowIndex; i >= 0; i--) {
                if (ds.getRow(i).getValue("MENU_LEVELA_NO") < menuLvl) {
                    upMenuId = ds.getRow(i).getValue("MENU_NO");
                    break;
                }
            }
        } else if (upMenuId == -1) {
            upMenuId = 0;
        }
    }
    
    util.Submit.send(app, "subMaxMenuId", function(){
        
        var dmMaxMenuId = app.lookup("dmMaxMenuId");
        var maxMenuId = dmMaxMenuId.getValue("maxMenuId");
        
        //console.log("maxMenuId", maxMenuId);
        
        topMenuId = menuLvl == 1 ? Number(maxMenuId) : -1;

	    if (topMenuId == -1) {
	    	for (var i = rowIndex; i >= 0; i--) {
	    		var map = ds.getRowData(i);
	    		if (map["MENU_LEVELA_NO"] == "1") {
	    			topMenuId = map["MENU_NO"];
	    			break;
	    		}
	    	}
	    }
	    
        
        var twoDepthMenuId = menuLvl < 2 ? 0 : menuLvl == 2 ? Number(maxMenuId) : -1;
    
	    if (twoDepthMenuId == -1) {
	    	for (var i = rowIndex; i >= 0; i--) {
	    		var map = ds.getRowData(i);
	    		if (map["MENU_LEVELA_NO"] == "2") {
	    			twoDepthMenuId = map["MENU_NO"];
	    			break;
	    		}
	    	}
	    }
	    
        var newRowData = {
            "MENU_NO": Number(maxMenuId), 
            "MENU_NM": "", 
            "UP_MENU_ID": upMenuId,
            "TOP_MENU_ID": topMenuId,
            "TWO_DEPTH_MENU_ID": twoDepthMenuId,
            "URL_ADDR": "",
            "PARA_CN": "",
            "PROGRM_ID": "",
            "MENU_LEVELA_NO": menuLvl,
            "MENU_RM_CN": ""
        };
        
        if (rowCount == 0) {
            ds.addRowData(newRowData);
        } else {
            //alert("rowIndex : " + rowIndex);
            var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
            
            for (; i < rowCount; i++) {
                if (ds.getRow(i).getValue("MENU_LEVELA_NO") <= menuLvl) {
                    break;
                }
            }
            
            //alert("i : " + i + ", rowCount : " + rowCount);
            
            //ds.insertRowData(i, i <= rowCount - 1 ? false : true, newRowData);
            //console.log("i", i, "rowCount", rowCount, "rowIndex", rowIndex);
            ds.insertRowData(i + (rowIndex + 1 == rowCount ? 1 : 0), i == rowIndex ? true : false, newRowData);
        }
    
        ds.commit();
        
        //var rows = ds.getRowDataRanged();
        
        //console.log("rows", rows);
    });
}


/*
 * "하위신규" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    ///** @type cpr.data.DataSet */ 
    //var ds = app.getAppProperty("ds");
    var ds = app.lookup("dsMenuList");
    
    ///** @type cpr.controls.Grid */ 
    //var grd = app.getAppProperty("grd");
    var grd = app.lookup("grdList");
    
    //ds.addRow();
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var selectedRow = grd.getSelectedRow();
    
    var menuLvl = Number(selectedRow.getValue("MENU_LEVELA_NO")) + 1;
    var upMenuId = selectedRow.getValue("MENU_NO");
    //var topMenuId = selectedRow.getValue("TOP_MENU_ID") == null ? selectedRow.getValue("MENU_NO") : selectedRow.getValue("TOP_MENU_ID");
    
    //alert("menuLvl : " + menuLvl);
    
    util.Submit.send(app, "subMaxMenuId", function(){
        
        var dmMaxMenuId = app.lookup("dmMaxMenuId");
        var maxMenuId = dmMaxMenuId.getValue("maxMenuId");
        
        //console.log("maxMenuId", maxMenuId);
        
        var topMenuId = menuLvl == 1 ? Number(maxMenuId) : -1;

	    if (topMenuId == -1) {
	    	for (var i = rowIndex; i >= 0; i--) {
	    		var map = ds.getRowData(i);
	    		if (map["MENU_LEVELA_NO"] == "1") {
	    			topMenuId = map["MENU_NO"];
	    			break;
	    		}
	    	}
	    }
	    
        var twoDepthMenuId = menuLvl < 2 ? 0 : menuLvl == 2 ? Number(maxMenuId) : -1;
    
	    if (twoDepthMenuId == -1) {
	    	for (var i = rowIndex; i >= 0; i--) {
	    		var map = ds.getRowData(i);
	    		if (map["MENU_LEVELA_NO"] == "2") {
	    			twoDepthMenuId = map["MENU_NO"];
	    			break;
	    		}
	    	}
	    }
	    
        var newRowData = {
            "MENU_NO": Number(maxMenuId), 
            "MENU_NM": "", 
            "UP_MENU_ID": upMenuId,
            "TOP_MENU_ID": topMenuId,
            "TWO_DEPTH_MENU_ID": twoDepthMenuId,
            "URL_ADDR": "",
            "PARA_CN": "",
            "PROGRM_ID": "",
            "MENU_LEVELA_NO": menuLvl,
            "MENU_RM_CN": ""
        };
        
        //console.log("rowIndex", rowIndex);
        
        //console.log(typeof ds.getFilterExpr() + ", " + ds.getFilterExpr());
        
        //if (typeof ds.getFilterExpr() == "undefined" || ds.getFilterExpr() == null) {
           ds.insertRowData(rowIndex, true, newRowData);
        //} else {
          // ds.insertRowData(rowIndex + 1, true, newRowData);
        //}
    
        ds.commit();
        
        //var rows = ds.getRowDataRanged();
        //console.log("rows", rows);

    });
    
}


/*
 * "삭제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    if (!confirm("삭제하시겠습니까?")) {
        return;
    }
    
    ///** @type cpr.data.DataSet */ 
    //var ds = app.getAppProperty("ds");
    var ds = app.lookup("dsMenuList");
    
    ///** @type cpr.controls.Grid */ 
    //var grd = app.getAppProperty("grd");
    var grd = app.lookup("grdList");
    
    var rowCount = ds.getRowCount();
    
    //console.log("rowCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    var dsDeletedMenuId = app.lookup("dsDeletedMenuId");
    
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
        var currLevel = row.getValue("MENU_LEVELA_NO");
        
        var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");

        //console.log("delete nextIdx", nextIdx);
        
        if (nextIdx == ds.getRowCount()) {
            
            var findRows = ds.findAllRow("MENU_LEVELA_NO <= " + row.getValue("MENU_LEVELA_NO"));
            
            if (findRows[findRows.length - 1].getIndex() == rowIndex) {
                nextIdx = ds.getRowCount();
            } else {
                return;
            }
        }
        
        for (var i = nextIdx - 1; i >= rowIndex; i--) {
            //console.log("deleteIdx", i);
            dsDeletedMenuId.addRowData({"MENU_NO" : ds.getRow(i).getValue("MENU_NO")});
            ds.deleteRow(i);
        }

        ds.commit();
                
    } else {
        dsDeletedMenuId.addRowData({"MENU_NO" : ds.getRow(rowIndex).getValue("MENU_NO")});
        ds.deleteRow(rowIndex);
        ds.commit();
    }
    
}



function hasChildren(ds, rowIndex, rowCount) {

    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("MENU_LEVELA_NO");
    
    // 다음 row 가 존재하면서
    if (rowIndex + 1 < rowCount) {
        
        // 다음 row level 이 더 클 때
        var nextRow = ds.getRow(rowIndex + 1);
        var nextLevel = nextRow.getValue("MENU_LEVELA_NO");
        
        if (currLevel < nextLevel) {
            return true;
        }
    }
    
    return false;
}

function hasParent() {}

function prevRowIndexSameLevel(ds, rowIndex) {

    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("MENU_LEVELA_NO");
    
    var findRows = ds.findAllRow("MENU_LEVELA_NO <= " + currRow.getValue("MENU_LEVELA_NO"));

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
                } else if (findRows[i - 1].getValue("MENU_LEVELA_NO") < currRow.getValue("MENU_LEVELA_NO")) {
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

    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("MENU_LEVELA_NO");
    
    var findRows = ds.findAllRow("MENU_LEVELA_NO <= " + currRow.getValue("MENU_LEVELA_NO"));

    //console.log("findRows1", findRows);
    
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
                if (small != "small" && findRows[i + 1].getValue("MENU_LEVELA_NO") < currRow.getValue("MENU_LEVELA_NO")) {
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
 * "매핑" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
     
    var ds = app.lookup("dsMenuList");
    var grd = app.lookup("grdList");
    
    var voRootIns = app.getRootAppInstance();
    
    voRootIns.openDialog("app/itgcms/sysmgmt/01_pgmenu/ProgramList", {
        height : 580,
        width : 980
    }, function(dialog) {
        dialog.addEventListener("close", function(e){
            var voRtrnVal = e.returnValue;
            //alert(voRtrnVal);
            //alert(dialog.returnValue);
            
            if (dialog.returnValue != null && dialog.returnValue != "") {
                var tmpArr = dialog.returnValue.split("|");
                var rowIndex = grd.getSelectedRowIndex();
                ds.setValue(rowIndex, "URL_ADDR", tmpArr[0]);
                ds.setValue(rowIndex, "PROGRM_NM", tmpArr[1]);
                ds.setValue(rowIndex, "PROGRM_ID", tmpArr[2]);
                ds.commit();
            }
                        
            //var juso = app.lookup("juso");
            //juso.value = dialog.returnValue;
        });
    });
}


/*
 * "위로" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn6 = e.control;
    
    var ds = app.lookup("dsMenuList");
    var grd = app.lookup("grdList");
    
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
        var currLevel = row.getValue("MENU_LEVELA_NO");
        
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
        
        if (prevRow != null && prevRow.getValue("MENU_LEVELA_NO").toString() == row.getValue("MENU_LEVELA_NO").toString()) {
            
            //console.log(row.getRowData());
            
            var newRowData = row.getRowData();
            
            //var newRowData = {
                //"MENU_NO": row.getValue("MENU_NO").toString(), 
                //"MENU_NM": row.getValue("MENU_NM"), 
                //"UP_MENU_ID": row.getValue("UP_MENU_ID").toString(),
                //"TOP_MENU_ID": row.getValue("TOP_MENU_ID").toString(),
                //"URL_ADDR": row.getValue("URL_ADDR"),
                //"PARA_CN": row.getValue("PARA_CN"),
                //"PROGRM_ID": row.getValue("PROGRM_ID"),
                //"MENU_LEVELA_NO": row.getValue("MENU_LEVELA_NO").toString(),
                //"RM_CN": row.getValue("RM_CN")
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
 * "아래로" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    
    var ds = app.lookup("dsMenuList");
    var grd = app.lookup("grdList");
    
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
        var currLevel = row.getValue("MENU_LEVELA_NO");
        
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
    
        if (nextRow != null && nextRow.getValue("MENU_LEVELA_NO").toString() == row.getValue("MENU_LEVELA_NO").toString()) {
            
            var newRowData = row.getRowData();
            
            //var newRowData = {
                //"MENU_NO": row.getValue("MENU_NO").toString(), 
                //"MENU_NM": row.getValue("MENU_NM"), 
                //"UP_MENU_ID": row.getValue("UP_MENU_ID").toString(),
                //"TOP_MENU_ID": row.getValue("TOP_MENU_ID").toString(),
                //"URL_ADDR": row.getValue("URL_ADDR"),
                //"PARA_CN": row.getValue("PARA_CN"),
                //"PROGRM_ID": row.getValue("PROGRM_ID"),
                //"MENU_LEVELA_NO": row.getValue("MENU_LEVELA_NO").toString(),
                //"RM_CN": row.getValue("RM_CN")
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
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsMenuList");
    var grd = app.lookup("grdList");
    var cmb = app.lookup("cmb2");
    
    //var targetDS = app.lookup("dsMenuList");
    
    //targetDS.clear();

    //ds.commit();
    ds.clearFilter();
    
    var checkCnt = ds.getConditionalRowCount("MENU_NM == null or MENU_NM == ''");
    if (checkCnt > 0) {
        util.Msg.alert(app, "메뉴명을 확인해주시기 바랍니다.");
        return;
    }
    
    cmb.value = 0;
    
    //ds.copyToDataSet(targetDS);
    //ds.clearFilter();
    /** @type cpr.data.DataSet */
    var dsMenuListStr = app.lookup("dsMenuListStr");
    
    dsMenuListStr.clear();
    
    for (var i=0; i < ds.getRowCount(); i++) {
        var row = ds.getRowData(i);
        
        var rowDataStr = row["MENU_NO"] + "|" + 
                            row["MENU_NM"] + "|" + 
                            row["URL_ADDR"] + "|" + 
                            row["PROGRM_NM"] + "|" + 
                            row["UP_MENU_ID"] + "|" + 
                            row["UP_MENU_NM"] + "|" + 
                            row["MENU_LEVELA_NO"] + "|" + 
                            row["MENU_RM_CN"] + "|" + 
                            row["PROGRM_ID"] + "|" + 
                            row["PARA_CN"] + "|" + 
                            row["TOP_MENU_ID"] + "|" + 
                            row["TOP_MENU_NM"] + "|" + 
                            row["TWO_DEPTH_MENU_ID"] + "|" + 
                            row["TWO_DEPTH_MENU_NM"] + "|" +
                            ds.getRowStateString(i);

        dsMenuListStr.addRowData({ "str" : rowDataStr });
        dsMenuListStr.commit();
    }
    
    
    //console.log("dsMenuList", ds.getRowCount());
    
    /** @type cpr.data.DataSet */
    var dsDeletedMenuId = app.lookup("dsDeletedMenuId");
    
    //console.log("dsDeletedMenuId", dsDeletedMenuId.getRowCount());
    
    util.Submit.send(app, "subSaveMenu", function(pbSuccess) {
        if (pbSuccess) {
            util.Submit.send(app, "subMenu", function(){
                
                //ds.clear();
                
                //targetDS.copyToDataSet(ds);
                
                ds.commit();
                
                util.Msg.alert(app, "저장되었습니다.", null, function(){
					 cmb.value = 0;
				 });
                
            });
        }
    });
    
}



/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
    //doList();
    
    var cmb2 = app.lookup("cmb2");
    
    var grd2 = app.lookup("grdList");
    
    if (cmb2.value == 0) {
        grd2.clearFilter();
    } else {
        grd2.filter("TOP_MENU_ID == '" + cmb2.value + "' or MENU_NO == '" + cmb2.value + "'");
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb2 = e.control;
    
    //var grd2 = app.lookup("grdList");
    
    //if (cmb2.value == 0) {
        //grd2.clearFilter();
    //} else {
        //grd2.filter("TOP_MENU_ID == '" + cmb2.value + "' or MENU_NO == '" + cmb2.value + "'");
    //}
}


/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    var cmb2 = app.lookup("cmb2");
    
    var grd2 = app.lookup("grdList");
    
    cmb2.value = 0;
    
    grd2.clearFilter();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var cmb2 = app.lookup("cmb2");
    
    var grd2 = app.lookup("grdList");
    
    cmb2.value = 0;
    
    grd2.clearFilter();
}

/*
 * "펼치기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    var grdList = app.lookup("grdList");
    
    grdList.expandAll();
}

/*
 * "전체닫기" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    var grdList = app.lookup("grdList");
    
    grdList.collapseAll(true);
}

/*
 * "저장" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
	var btnSave2 = e.control;
	
	var selector = ".grpContents2";

	var popWindow = null;
	
	html2canvas(document.querySelector(selector), {
		allowTaint : true,
		useCORS : true,
		width: 1500,
		windowWidth: 1500,
		//height: 3000,
		scale: 1,
		//scrollY: -window.scrollY, // 현재 스크롤 위치 보정
		//scrollY: -window.scrollY,
        //useCORS: true,             // 외부 이미지가 있다면 이 옵션도 필요
        //scrollX: 0,
        //scrollY: 0,
        //windowWidth: document.documentElement.scrollWidth,
        //windowHeight: document.documentElement.scrollHeight
	}).then(canvas => {
			
		var width = 1024;
		//var width = 1920;
		var height = 768;

		popWindow = window.open('about:blank', "print", 'left=100,top=100,height=' + height + ',width=' + width);

	
        // 새 창에 내용을 작성합니다.
        popWindow.document.write('<html><head><title>Print</title>' +
            //'<link rel="stylesheet" media="all" href="/resource/css/cleopatra.css"/>' +
            //'<link rel="stylesheet" media="all" href="/ui/theme/ncc/cleopatra-theme.css"/>' +
            //'<link rel="stylesheet" media="all" href="/ui/theme/ncc/custom-theme.css"/>' +
            '' +
            '<style type="text/css">' +
            '@media print {' +
            '    html {' +
            '        zoom: 80%;' +
            '    }' +
            '    body {' +
            '        width: 100%;' +
            //'        height: 100%;' +
            '        height: auto;' +
            '        overflow: visible;' +
            '    }' +
            '}' +
            '</style>' +
            //"</head><body style='width:1554px; margin:0px; overflow:visible; min-width:fit-content;'><img src='" + canvas.toDataURL() + "' />" +
            "</head><body style='margin:0px; overflow:visible; min-width:fit-content;'><img src='" + canvas.toDataURL() + "' width='120%' />" +
            '</body></html>');

	}).then(() => {
		popWindow.print();
		setTimeout(function() {popWindow.close();}, 200);
	});
	
}
