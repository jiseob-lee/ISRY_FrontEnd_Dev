/************************************************
 * RightsManageUser.js
 * Created at 2021. 11. 8. 오후 4:23:41.
 *
 * @author 210616
 * @수정로그 : 
 * - 디자인 수정: Kim.MyeongHee 2022-08-01 
 ************************************************/

var util = createCommonUtil();

var dataSetRights = null;

var menuId = null;
var header = null;

var grd1Layout2 = null;
var gapGlobal2 = null;
var menuIdGlobal2 = null;
var dataSetRightsGlobal2 = new cpr.data.DataSet("dsRightsGlobal1");

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	app.lookup("cmb1").value = "id";	
	
	var dsMenuList = null;
	//var grd1 = app.lookup("grdList");
	
	var submission = app.lookup("subMenu");

	submission.addEventListener("submit-done", function(e){
	
		//console.log("responseText", e.control.xhr.responseText); // response값 정상적으로 출력
		//console.log("responseXML", e.control.xhr.responseXML);
		
		dataSetRightsGlobal2.clear(true);
		
		var json = JSON.parse(e.control.xhr.responseText);
		
		//console.log("json", json);

		menuId = json.menuId.split("|");
		header = json.header.split("|");
		
		//console.log("menuId.length", menuId.length);
		//console.log("header.length", header.length);
		
        //console.log("menuId", menuId);
        //console.log("header", header);
        
		setGrid(json.dsAllMenu);
		
		util.Msg.notify(app, "INF-M001");
	});

}


function setGrid(menu) {
	
	var columns = header;
	var dataSetColumns = new Array();
	var gridColumns = new Array();
	var gridCellsHeader = new Array();
	var gridCellsDetail = new Array();
    	
	columns.forEach(function(each, idx) {
		dataSetColumns.push({
			"name" : menuId[idx],
			"info" : each
		});
		
        gridColumns.push({
            "width" : idx == 0 || idx == 1 ? "50px" : idx == 2 ? "200px" : "150px" 
        });
		
		gridCellsHeader.push({
			"constraint": {
                "rowIndex": 0,
                "colIndex": idx
            },
            "configurator": function(cell) {
                //cell.text = each;
                cell.text = idx == 0 ? "선택" : idx == 2 ? "아이디 (사용자명)" : each;
                cell.visible = idx == 1 ? false : true;
            }
		});
		
		gridCellsDetail.push({
			"constraint": {
                "rowIndex": 0,
                "colIndex": idx
            },
            "configurator": function(cell) {
                cell.columnName = menuId[idx];
                //cell.columnName = cell.rowIndex;
                //cell.columnType = "checkbox";
                
                if (idx == 0) {
                    cell.columnType = "checkbox";

                } else if (idx >= 3) {
                    cell.control = (function() {
                        var checkBox_2 = new cpr.controls.CheckBox("cbx11" + idx);
                        if(checkBox_2.isBindable("value")){
                            //cell.
                            //for (dataSetRights) {
                                //cell.
                            //}
                            //checkBox_2.bind("value").toDataSet(dataSetRights, each, dataSetRights.);
                            checkBox_2.bind("value").toDataColumn(menuId[idx]);
                        }
                        
                        checkBox_2.trueValue = "Y";
                        checkBox_2.falseValue = "N";
                        checkBox_2.style.addClass("cl-nodatamsg");
                        return checkBox_2;
                    })();
                
                } else if (idx == 2) {
                    cell.style.css("cursor", "pointer");
                }
            }
        });
	});
	
	//console.log("dataSetColumns.length 1", dataSetColumns.length);
	
	//console.log("dataSetColumns 1", dataSetColumns);
	
	dataSetRights = app.lookup("dsRights");
	
	dataSetRights.parseData({
		"columns" : dataSetColumns,
		"rows" : menu
	});
	
	//console.log("dataSetColumns.length 2", dataSetColumns.length);
	
	menuIdGlobal2 = menuId;
	
	//dataSetRightsGlobal2.clear(true);
	
    dataSetRightsGlobal2.parseData({
        "columns" : dataSetColumns,
        "rows" : menu
    });
    
    //console.log("dataSetColumns.length 3", dataSetColumns.length);
    
    //console.log("dataSetColumns 3", dataSetColumns);
    
    //console.log("dataSetRightsGlobal2.getColumnCount 1", dataSetRightsGlobal2.getColumnCount());
    
    //console.log("dataSetRightsGlobal2.getColumnNames 1", dataSetRightsGlobal2.getColumnNames());
    
    //console.log("dataSetRightsGlobal2", dataSetRightsGlobal2.getRowDataRanged());
    
	//console.log("dataSetRights", dataSetRights.getRow(2).getRowData());
	//console.log("gridCellsHeader", gridCellsHeader);
	
	var grid = app.lookup("grdList");
	
	grid.init({
		"dataSet" : dataSetRightsGlobal2,
		"columns" : gridColumns,
		"header" : {
				"rows" : [{"height" : "30px"}],
				"cells" : gridCellsHeader
			},
		"detail" : {
				"rows" : [{"height" : "30px"}],
				"cells" : gridCellsDetail
			}
	});

    for (var i=0; i < grid.header.getCellIndices().length; i++) {
        grid.header.getColumn(i).style.css("font-size", "10pt");
    }

    grid.detail.getColumn(1).style.css("font-size", "10pt");
    grid.detail.getColumn(2).style.css("font-size", "10pt");
    
    var dsMenuList = app.lookup("dsMenuList");
    
    gapGlobal2 = grid.getColumnLayout().header.length - dsMenuList.getRowCount();
    
    grid.leftSplit = gapGlobal2;
    
    //console.log("gapGlobal2", gapGlobal2);
    //console.log("dataSetRightsGlobal2.getColumnCount 2", dataSetRightsGlobal2.getColumnCount());
    
    grd1Layout2 = grid.getColumnLayout();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(/* cpr.events.CGridMouseEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd1 = e.control;
	
	//alert("cellIndex : " + e.cellIndex + "\nrowIndex : " + e.rowIndex + "\nRIGHT_ID : " + dataSetRights.getRow(e.rowIndex).getValue("AUTHRT_ID"));
	
	if (e.cellIndex == 2) {
		
		var userId = dataSetRights.getRow(e.rowIndex).getValue("USER_ID");
		var userName = dataSetRights.getRow(e.rowIndex).getValue("USER_NAME");
		
		//alert(e.rowIndex);
		var initValue = { "rightIdName" : userId + "|" + userName };
				
        util.Dialog.open(app, "app/itgcms/sysmgmt/03_rights/RightsManageUser2", "사용자별 상세 권한 관리", 1080, 760, function(e) {
            
            //app.setHostProperty("returnValue", "");
            //app.close();
            
            var dialog = e.control;
            //alert("1");
            
            var dmUserId = app.lookup("dmUserId");
            dmUserId.setValue("userId", userId);
            
            util.Submit.send(app, "subUserRights2", function(pbSuccess){
            	if (pbSuccess) {
            		var dsMenuList2 = app.lookup("dsMenuList2");
            		
            		var grdList = app.lookup("grdList");
            		var findRow = grdList.findFirstRow("USER_ID == '" + userId + "'");
					var idx = findRow.getIndex();
					
            		for (var i=0; i < dsMenuList2.getRowCount(); i++) {
	            		var menuNo = dsMenuList2.getRow(i).getValue("MENU_NO");
	            		var rightExists = dsMenuList2.getRow(i).getValue("RIGHT_EXISTS");
	            		grdList.setCellValue(idx, menuId.indexOf("I" + menuNo), rightExists);
            		}
            		
            		dataSetRightsGlobal2.commit();
            	}
            });
            
        }, initValue);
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
	//var cmb2 = e.control;
	var cmb2 = app.lookup("cmb2");
	/*
	if (cmb2.value == "0|0") {
		
		util.Msg.confirm(app, "시간이 소요됩니다.\n전체 메뉴를 조회하시겠습니까?", null, function() {
	        util.Submit.send(app, "subMenu", function(pbSuccess) {
				if (pbSuccess) {
					
				}
			});
	    }, null, "전체 조회 확인");
	
	} else {
	
		util.Submit.send(app, "subMenu", function(pbSuccess) {
			if (pbSuccess) {
				
			}
		});
	}
	*/
}


/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    //var dsRights = app.lookup("dsRights");
    
    //dataSetRights.clear();
    
    var rowDatas = dataSetRightsGlobal2.getRowDatasByState(cpr.data.tabledata.RowState.UPDATED);
    //dataSetRightsGlobal2.copyToDataSet(dataSetRights);
    
    //console.log("rowDatas", rowDatas[cpr.data.tabledata.RowState.UPDATED]);
    
    if (ValueUtil.isNull(rowDatas[cpr.data.tabledata.RowState.UPDATED]) 
    	|| rowDatas[cpr.data.tabledata.RowState.UPDATED].length == 0) {
    	util.Msg.alert(app, "수정된 행이 없습니다.");
    	return;
    }
    
    //console.log("rowDatas.length", rowDatas[cpr.data.tabledata.RowState.UPDATED].length);
    
    var dsRightsStr = app.lookup("dsRightsStr");
    var dmRightsKeys = app.lookup("dmRightsKeys");
    
    dsRightsStr.clear();
    dmRightsKeys.clear();
    
    //for (var i=0; i < dataSetRights.getRowCount(); i++) {
        //var rowData = dataSetRights.getRow(i).getRowData();
    for (var i=0; i < rowDatas[cpr.data.tabledata.RowState.UPDATED].length; i++) {
        var rowData = rowDatas[cpr.data.tabledata.RowState.UPDATED][i];
        var keysArr = Object.keys(rowData);
        
        //console.log("rowData", rowData);
        //console.log("keysArr", keysArr);
        
        //if (dmRightsKeys.getValue("keysStr") != null && dmRightsKeys.getValue("keysStr") != "") {
        if (i == 0) {
            //var keyData = {"keysStr" : keysArr.join(",")};
            dmRightsKeys.setValue("keysStr", keysArr.join(","));
        }
        var arr = new Array();
        for (var j=0; j < keysArr.length; j++) {
            if (j == 2) {
                arr.push("NAME");
            } else {
                arr.push(rowData[keysArr[j]] == "" ? "N" : rowData[keysArr[j]]);
            }
        }
        var rowData = {"rightsStr" : arr.join(",")};
        
        //console.log("rightsStr", rowData["rightsStr"]);
        
        dsRightsStr.addRowData(rowData);
    }
    
    //console.log("keysStr", dmRightsKeys.getValue("keysStr"));
    
    //alert("1");
    //console.log("RowCount", dataSetRights.getRowCount());
    
    //console.log("dataSetRightsGlobal2", dataSetRightsGlobal2.getRow(4).getRowData());
    //console.log("dataSetRights", dataSetRights.getRow(4).getRowData());
    
    util.Submit.send(app, "subSaveUserAuth", function(pbSuccess) {
    //app.lookup("subSaveUserAuth").send().then(function() {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.");
            //app.lookup("dsMenuList").commit();
            //app.lookup("dsRights").commit();
            dataSetRightsGlobal2.commit();
        }
    });
    
    //console.log("dataSetRightsGlobal2", dataSetRightsGlobal2.getRow(3).getRowData());
}


/*
 * "검색" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;
	
	var dmSearchInfo = app.lookup("dmSearchInfo");
	var searchValue = dmSearchInfo.getValue("searchValue");
	
	if (searchValue == null || searchValue == "" || searchValue.length < 2) {
	    util.Msg.alert(app, "검색어를 두 자 이상 입력해주시기 바랍니다.");
	    return;
	}
	
	var cmb2 = app.lookup("cmb2");
	
	if (cmb2.value == "0|0") {
		
		util.Msg.confirm(app, "시간이 소요됩니다.\n전체 메뉴를 조회하시겠습니까?", null, function() {
	        util.Submit.send(app, "subMenu", function(pbSuccess) {
				if (pbSuccess) {
					
				}
			});
	    }, null, "전체 조회 확인");
	
	} else {
	
		util.Submit.send(app, "subMenu", function(pbSuccess) {
			if (pbSuccess) {
				
				var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK");
				var topMenuNo = util.Auth.getUserInfo(app, "TOP_MENU_NO");
				
				var cmb2 = app.lookup("cmb2");
				
				var dsRootMenuList = app.lookup("dsRootMenuList")
				
				
				//if (ValueUtil.isNull(cmb2.dataSet) || ValueUtil.isNull(cmb2.dataSet.getRowDataRanged()) || cmb2.dataSet.getRowDataRanged().length == 0) {
				if (cmb2.getItems().length == 0) {
					
					for (var i=0; i < dsRootMenuList.getRowCount(); i++) {
						
						var row = dsRootMenuList.getRow(i);
						
						var val = row.getValue("UNT_TASKWK_SE_CD") + "|" + row.getValue("MENU_NO");
						
						if (untTaskwk != "ETC" && untTaskwk != "U15") {
							if (topMenuNo == row.getValue("MENU_NO")) {
								cmb2.addItem(new cpr.controls.Item(row.getValue("TOP_MENU_NM"), val));
							}
						} else {
							cmb2.addItem(new cpr.controls.Item(row.getValue("TOP_MENU_NM"), val));
						}
					}
					
					if (untTaskwk == "ETC" || untTaskwk == "U15") {
						cmb2.addItem(new cpr.controls.Item("- 전체 -", "0|0"));
						//cmb2.value = dsRootMenuList.getRowData(0)["UNT_TASKWK_SE_CD"];
					}
					
					if (!ValueUtil.isNull(cmb2.getItem(0))) {
						cmb2.value = cmb2.getItem(0).value;
					}
				}
				
	    		//app.lookup("cmb2").value = 0;
	    		
	    		//onCmb2SelectionChange2();
	    		
	    		util.Msg.notify(app, "INF-M001");
			}
		});
	}
}


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
   // 버튼권한 처리
   util.Auth.setBtnUseAuth(app, "btnSave");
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

    app.lookup("cmb2").value = 0;
        
    var dmSearchInfo = app.lookup("dmSearchInfo");
    dmSearchInfo.setValue("searchValue", "");
    
    util.Submit.send(app, "subMenu", function(pbSuccess) {
    //app.lookup("subMenu").send().then(function () {
       if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 RowCheckbox가 체크 되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrdListRowCheck(e){
    var grdList = e.control;    
    var vnRowIdx = e.rowIndex;    
    
    var vaHdrCellIdxs = grdList.header.getCellIndices();
    var vaHdrCell = grdList.getColumnLayout().header;
    
    if(vaHdrCellIdxs.length < 1) return false;
    
    vaHdrCellIdxs.forEach(function(cellIdx){
    	var vbHdrVisble = vaHdrCell[cellIdx].visible;
    	
    	// 숨김 컬럼일경우 예외처리
    	if(!vbHdrVisble) return false;
    	
    	var vsColNm = grdList.detail.getColumn(cellIdx).columnName;
    	
    	// 사용자명, ID 컬럼 예외처리
    	if(vsColNm == "USER_ID" || vsColNm == "USER_ID2" || vsColNm == "USER_NAME") return false;   
    	
    	grdList.setCellValue(vnRowIdx, cellIdx, "Y");
    });
      
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 RowCheckbox가 체크 해제되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrdListRowUncheck(e){
    var grdList = e.control;
    var vnRowIdx = e.rowIndex;    
    
    var vaHdrCellIdxs = grdList.header.getCellIndices();
    var vaHdrCell = grdList.getColumnLayout().header;
    //console.log("vaHdrCell", vaHdrCell);
    if(vaHdrCellIdxs.length < 1) return false;
    
    vaHdrCellIdxs.forEach(function(cellIdx){
        var vbHdrVisble = vaHdrCell[cellIdx].visible;
        
        // 숨김 컬럼일경우 예외처리
        if(!vbHdrVisble) return false;
        
        var vsColNm = grdList.detail.getColumn(cellIdx).columnName;
        //console.log("vsColNm", vsColNm);
        // 사용자명, ID 컬럼 예외처리
        if(vsColNm == "USER_ID" || vsColNm == "USER_ID2" || vsColNm == "USER_NAME") return false;   
        
        grdList.setCellValue(vnRowIdx, cellIdx, "N");
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
        
    var dmSearchInfo = app.lookup("dmSearchInfo");
    dmSearchInfo.setValue("searchValue", "");
    dmSearchInfo.setValue("searchField", "id");
    
    if (app.lookup("dsRootMenuList").getRowCount() > 0) {
    	var cmb2 = app.lookup("cmb2");
    	cmb2.value = cmb2.getItem(0).value;
    }
    
    util.Control.redraw(app, ["grpSearch"]);
    
}
