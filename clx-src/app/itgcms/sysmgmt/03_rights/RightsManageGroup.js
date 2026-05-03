/************************************************
 * RightsManageGroup.js
 * Created at 2021. 11. 8. 오후 4:23:27.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

var dataSetRights = null;

var menuId = null;
var header = null;

var grd1Layout1 = null;
var gapGlobal1 = null;
var menuIdGlobal1 = null;
var dataSetRightsGlobal1 = new cpr.data.DataSet("dsRightsGlobal1");

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

	var dsMenuList = null;
	var grd1 = app.lookup("grdList");
	
	var submission = app.lookup("subMenu");

	submission.addEventListener("submit-done", function(e) {
	
		//console.log("responseText", e.control.xhr.responseText); // response값 정상적으로 출력
		//console.log("responseXML", e.control.xhr.responseXML);
		
		dataSetRightsGlobal1.clear(true);
		
		var json = JSON.parse(e.control.xhr.responseText);
		
		//console.log("json", json);

		menuId = json.menuId.split("|");
		header = json.header.split("|");
		
		setGrid(json.dsAllMenu);
		
		util.Msg.notify(app, "INF-M001");
	});

    util.Submit.send(app, "subMenu", function(pbSuccess) {
	//submission.send().then(function () {
		if (pbSuccess) {
			
			dsMenuList = app.lookup("dsMenuList");
			
			var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK");
			var topMenuNo = util.Auth.getUserInfo(app, "TOP_MENU_NO");
			
			//console.log("untTaskwk", untTaskwk);
			//console.log("topMenuNo", topMenuNo);
			
			var cmb2 = app.lookup("cmb2");
			//cmb2.setItemSet(dvTopMenu, {label: "menuNm", value: "menuId"});
			
			var dsRootMenuList = app.lookup("dsRootMenuList")
			
			//console.log("RowCount", dsRootMenuList.getRowCount());
			
			//console.log("RowData", dsRootMenuList.getRowDataRanged());
			
			for (var i=0; i < dsRootMenuList.getRowCount(); i++) {
				
				var row = dsRootMenuList.getRow(i);
				
				var val = row.getValue("UNT_TASKWK_SE_CD") + "|" + row.getValue("MENU_NO");
				
				//if (untTaskwk != "ETC" && untTaskwk != "U15") {
				if (untTaskwk != "U15") {
					if (topMenuNo == row.getValue("MENU_NO")) {
						cmb2.addItem(new cpr.controls.Item(row.getValue("TOP_MENU_NM"), val));
						//console.log("MENU_NM", row.getValue("TOP_MENU_NM"));
					}
				} else {
					cmb2.addItem(new cpr.controls.Item(row.getValue("TOP_MENU_NM"), val));
					//console.log("MENU_NM", row.getValue("TOP_MENU_NM"));
					//console.log("value", val);
				}
			}
			
			//if (untTaskwk == "ETC" || untTaskwk == "U15") {
			if (untTaskwk == "U15") {
				cmb2.addItem(new cpr.controls.Item("- 전체 -", "0|0"));
			}
			
			//cmb2.value = dsRootMenuList.getRowData(0)["UNT_TASKWK_SE_CD"];
			if (!ValueUtil.isNull(cmb2.getItem(0))) {
				cmb2.value = cmb2.getItem(0).value;
			}
			
			//for (var i=0; i < cmb2.getItemCount(); i++) {
				//var item = cmb2.getItem(i);
				//console.log("label", item.label, "value", item.value);
			//}
			
			//cmb2.value = "U01";
			//console.log("cmb2.value", cmb2.value);
			//console.log("UNT_TASKWK_SE_CD", app.lookup("dmRightsGroup").getValue("UNT_TASKWK_SE_CD"));
			//console.log("dsMenuList", dsMenuList.getRowCount(), dsMenuList.getRow(2).getValue("menuId"));
		
			//util.Control.redraw(app, ["btn1"]);
			
			util.Msg.notify(app, "INF-M001");
		}
	});
	
}

function setGrid(menu) {
	//var ownProps = Object.keys( menu[0] );
	//console.log("ownProps", ownProps);
	
	var columns = header;
	var dataSetColumns = new Array();
	var gridColumns = new Array();
	var gridCellsHeader = new Array();
	var gridCellsDetail = new Array();
    var menuIdGlobal1 = null;
	
	
	columns.forEach(function(each, idx) {
		dataSetColumns.push({
			"name" : menuId[idx],
			"info" : each
		});
		
		gridColumns.push({
			"width" : idx == 0 || idx == 1 ? "50px" : idx == 2 ? "250px" : "150px"
		});
		
		gridCellsHeader.push({
			"constraint": {
                "rowIndex": 0,
                "colIndex": idx
            },
            "configurator": function(cell) {
                cell.text = idx == 0 ? "선택" : idx == 2 ? "권한 그룹명" : each;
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
	
	dataSetRights = app.lookup("dsRights");
	
	dataSetRights.parseData({
		"columns" : dataSetColumns,
		//"columns" : menuId,
		"rows" : menu
	});
    
	menuIdGlobal1 = menuId;
		
	dataSetRightsGlobal1.parseData({
		"columns" : dataSetColumns,
		//"columns" : menuId,
		"rows" : menu
	});
	
	
	var grid = app.lookup("grdList");
	
	grid.init({
		"dataSet" : dataSetRightsGlobal1,
		"columns" : gridColumns,
		"header" : {
				"rows" : [{"height" : "29px"}],
				"cells" : gridCellsHeader
			},
		"detail" : {
				"rows" : [{"height" : "29px"}],
				"cells" : gridCellsDetail
			}
	});
	
	//for (var i=0; i < grid.header.getCellIndices(); i++) {
		//grid.header.getColumn(i).style.css("font-size", "10pt");
		//grid.detail.getColumn(i).style.css("font-size", "10pt");
	//}
	
	for (var i=0; i < grid.header.getCellIndices().length; i++) {
		grid.header.getColumn(i).style.css("font-size", "10pt");
	}

	grid.detail.getColumn(1).style.css("font-size", "10pt");
	grid.detail.getColumn(2).style.css("font-size", "10pt");
	
	var dsMenuList = app.lookup("dsMenuList");
	
	gapGlobal1 = grid.getColumnLayout().header.length - dsMenuList.getRowCount();
	
	grid.leftSplit = gapGlobal1;

    grd1Layout1 = grid.getColumnLayout();
    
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
	
	/*
	var cmb2 = app.lookup("cmb2");
	
	var grd1 = app.lookup("grdList");
	
	//grd1.filter("UP_MENU_ID == ''");
	//alert(cmb2.value);
	//console.log("dvMenu1", dvMenu1);
	
	var dsMenuList = app.lookup("dsMenuList");
	
	var layout = grd1.getColumnLayout();

	//console.log("layout", layout);
		
	//console.log("layout", layout.header.length, "dvMenu1", dvMenu1.getRowCount());
	
	for (var i=0; i < dsMenuList.getRowCount(); i++) {
		var topMenuId = dsMenuList.getRow(i).getValue("TOP_MENU_ID");
		var menuId = dsMenuList.getRow(i).getValue("MENU_NO");
		if (cmb2.value != 0 && cmb2.value != topMenuId && cmb2.value != menuId) {
			//grd1.detail.getControl(i + 3).bind("visible").toExpression(false);
			//grd1.setColumnLayout(layout);
			layout.header[i + gapGlobal1].visible = false;
		} else {
			layout.header[i + gapGlobal1].visible = true;
		}
	}

	grd1.setColumnLayout(layout);
	grd1.redraw();
	
	//grd1.detail.getControl(2).bind("visible").toExpression("#grd1.getSelectedRowIndex()==getIndex()? false: true");
	
	grd1Layout1 = layout;
	*/
}

//function test() { return "width : '30px';"; }

function checkCallPage(grd) {

	/** @type cpr.controls.Grid */
	var grid = app.lookup(grd);
	
	var index = 3;
	
	//for (var i = 0; i <= 6; i++) {
		
		/** @type cpr.controls.ComboBox */ 		
		var control = grid.detail.getControl(4); // 그리드에 배치한 컨트롤
		
		//var items = control.getItems();
		
		//items.some(items, function(item, idx) {
			//control.deleteAllItems();setItemEnable(item, false);
		//});
		
		control.deleteAllItems();
		
		//control.setItemEnable(control, false);
		//control.deleteItem(0);
		//control.deleteItem(1);
		//grd.set CheckColumnEnabled(i, false);
	//}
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
	
	if (e.cellIndex == 2) {
		
		//alert(e.rowIndex);
		
		var voRootIns = app.getRootAppInstance();
		
		voRootIns.openDialog("app/itgcms/sysmgmt/03_rights/RightsManageGroup2", {
			height : 760,
			width : 1080
		}, function(dialog){
			
			dialog.ready(function(dialogApp){
				
				// 필요한 경우, 다이얼로그의 앱이 초기화 된 후, 앱 속성을 전달하십시오.
				// 다이얼로그로 전달할 initValue(파라미터);
				dialog.initValue = { "rightIdName" : 
					dataSetRights.getRow(e.rowIndex).getValue("AUTHRT_ID") + "|" 
					+ dataSetRights.getRow(e.rowIndex).getValue("AUTHRT_NM")
				};
			});
			
		}).then(function(returnValue) {
			util.Msg.alert(app, returnValue);
		});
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
    
    //var dsRights = app.lookup("dsRights");
    
    //dataSetRights.clear();
    
    //dataSetRightsGlobal1.copyToDataSet(dataSetRights);
    
    var rowDatas = dataSetRightsGlobal1.getRowDatasByState(cpr.data.tabledata.RowState.UPDATED);
    
    if (ValueUtil.isNull(rowDatas[cpr.data.tabledata.RowState.UPDATED]) 
    	|| rowDatas[cpr.data.tabledata.RowState.UPDATED].length == 0) {
    	util.Msg.alert(app, "수정된 행이 없습니다.");
    	return;
    }
    
    var dsRightsStr = app.lookup("dsRightsStr");
    var dmRightsKeys = app.lookup("dmRightsKeys");
    
    dsRightsStr.clear();
    dmRightsKeys.clear();


    //console.log("dataSetRightsGlobal1", dataSetRightsGlobal1.getRowCount());
    //console.log("dataSetRights", dataSetRights.getRowCount());
        
    //for (var i=0; i < dataSetRights.getRowCount(); i++) {
        //var rowData = dataSetRights.getRow(i).getRowData();
    for (var i=0; i < rowDatas[cpr.data.tabledata.RowState.UPDATED].length; i++) {
        var rowData = rowDatas[cpr.data.tabledata.RowState.UPDATED][i];
        var keysArr = Object.keys(rowData);
        //console.log(keysArr);
        //if (dmRightsKeys.getValue("keysStr") != null && dmRightsKeys.getValue("keysStr") != "") {
        if (i == 0) {
            //var keyData = {"keysStr" : keysArr.join(",")};
            dmRightsKeys.setValue("keysStr", keysArr.join(","));
        }
        var arr = new Array();
        for (var j=0; j < keysArr.length; j++) {
            //arr.push(rowData[keysArr[j]]);
            arr.push(rowData[keysArr[j]] == "" ? "N" : rowData[keysArr[j]]);
        }
        var rowData = {"rightsStr" : arr.join(",")};
        dsRightsStr.addRowData(rowData);
    }
    
    //alert("1");
    //console.log("RowCount", dataSetRights.getRowCount());
    
    //console.log("dataSetRightsGlobal1", dataSetRightsGlobal1.getRow(4).getRowData());
    //console.log("dataSetRights", dataSetRights.getRow(4).getRowData());
    
    util.Submit.send(app, "subSaveGrpAuth", function(pbSuccess) {
    //app.lookup("subSaveGrpAuth").send().then(function() {
        if (pbSuccess) {
          util.Msg.alert(app, "저장되었습니다.");
          dataSetRightsGlobal1.commit();
        }
    });
    
    //console.log("dataSetRightsGlobal1", dataSetRightsGlobal1.getRow(3).getRowData());
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
	var btnSearch = e.control;
	
	/*
	var dsMenuList = app.lookup("dsMenuList");
	
    util.Submit.send(app, "subMenu", function(){
	//submission.send().then(function () {

		dsMenuList = app.lookup("dsMenuList");
		
		dvMenu1 = new cpr.data.DataView("dvMenu1", dsMenuList);
		// "dv1"은 "ds1" 데이터셋에서 B컬럼의 값이 20이상인 행을 필터링하여 A컬럼으로 정렬한 데이터뷰로 설정합니다.
		dvMenu1.parseData({
			//"sortCondition": "A",
			"filterCondition": "URL_ADDR != null and URL_ADDR != ''"
		});
		
		dvTopMenu = new cpr.data.DataView("dvTopMenu", dsMenuList);
		dvTopMenu.parseData({
			"filterCondition": "MENU_LEVELA_NO == 1"
		});
		//var insertRow = dvTopMenu.insertRow(0, false);
		//var rowData = {"menuNm" : "- 전체 -", "menuId" : 0};
		//insertRow.setRowData(rowData);
		
		//var cmb2 = app.lookup("cmb2");
		//cmb2.setItemSet(dvTopMenu, {label: "menuNm", value: "menuId"});
		//cmb2.addItem(new cpr.controls.Item("- 전체 -", 0));
		//for (var i=0; i < dvTopMenu.getRowCount(); i++) {
			//var row = dvTopMenu.getRow(i);
			//cmb2.addItem(new cpr.controls.Item(row.getValue("MENU_NM"), row.getValue("MENU_NO")));
		//}
		//cmb2.value = 0;
		//console.log("dsMenuList", dsMenuList.getRowCount(), dsMenuList.getRow(2).getValue("menuId"));
	
	   util.Control.redraw(app, ["btn1"]);
	});
	*/
	
    //var dmRightsGroup = app.lookup("dmRightsGroup");
    //var groupName = dmRightsGroup.getValue("groupName");
    
    //if (groupName == null || groupName == "" || groupName.length < 2) {
        //alert("검색어를 두 자 이상 입력해주시기 바랍니다.");
        //return;
    //}
    
    //var dmSearchInfo = app.lookup("dmSearchInfo");
    util.Submit.send(app, "subMenu", function(pbSuccess) {
    //app.lookup("subMenu").send().then(function () {
       if (pbSuccess) {
            //app.lookup("cmb2").value = "0";
            
            //onCmb2SelectionChange();
            
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 버튼권한 처리
   util.Auth.setBtnUseAuth(app, "btnSave");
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
        if(vsColNm == "AUTHRT_ID" || vsColNm == "AUTHRT_ID2" || vsColNm == "AUTHRT_NM") return false;   
        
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
    
    if(vaHdrCellIdxs.length < 1) return false;
    
    vaHdrCellIdxs.forEach(function(cellIdx){
        var vbHdrVisble = vaHdrCell[cellIdx].visible;
        
        // 숨김 컬럼일경우 예외처리
        if(!vbHdrVisble) return false;
        
        var vsColNm = grdList.detail.getColumn(cellIdx).columnName;
        
        // 사용자명, ID 컬럼 예외처리
        if(vsColNm == "AUTHRT_ID" || vsColNm == "AUTHRT_ID2" || vsColNm == "AUTHRT_NM") return false;   
        
        grdList.setCellValue(vnRowIdx, cellIdx, "N");
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var cmb2 = app.lookup("cmb2");
    //cmb2.value = "0";
    if (!ValueUtil.isNull(cmb2.getItem(0))) {
		cmb2.value = cmb2.getItem(0).value;
	}
	
    var dsMenuList = app.lookup("dsMenuList");
    
    var dmRightsGroup = app.lookup("dmRightsGroup");
    dmRightsGroup.setValue("groupName", "");
    
    
    util.Submit.send(app, "subMenu", function(){
    //submission.send().then(function () {

        dsMenuList = app.lookup("dsMenuList");
        
        //dvMenu1 = new cpr.data.DataView("dvMenu1", dsMenuList);
        // "dv1"은 "ds1" 데이터셋에서 B컬럼의 값이 20이상인 행을 필터링하여 A컬럼으로 정렬한 데이터뷰로 설정합니다.
        //dvMenu1.parseData({
            //"sortCondition": "A",
            //"filterCondition": "URL_ADDR != null and URL_ADDR != ''"
        //});
        
        //dvTopMenu = new cpr.data.DataView("dvTopMenu", dsMenuList);
        //dvTopMenu.parseData({
            //"filterCondition": "MENU_LEVELA_NO == 1"
        //});
        //var insertRow = dvTopMenu.insertRow(0, false);
        //var rowData = {"menuNm" : "- 전체 -", "menuId" : 0};
        //insertRow.setRowData(rowData);
        
		//var cmb2 = app.lookup("cmb2");
		//cmb2.setItemSet(dvTopMenu, {label: "menuNm", value: "menuId"});
		
		//cmb2.addItem(new cpr.controls.Item("- 전체 -", 0));
		/*
		for (var i=0; i < dvTopMenu.getRowCount(); i++) {
			var row = dvTopMenu.getRow(i);
			if (untTaskwk != "ETC" && untTaskwk != "U15") {
				if (topMenuNo == row.getValue("MENU_NO")) {
					cmb2.addItem(new cpr.controls.Item(row.getValue("MENU_NM"), row.getValue("MENU_NO")));
				}
			} else {
				cmb2.addItem(new cpr.controls.Item(row.getValue("MENU_NM"), row.getValue("MENU_NO")));
			}
		}
		*/
		
		
        //var cmb2 = app.lookup("cmb2");
        //cmb2.setItemSet(dvTopMenu, {label: "menuNm", value: "menuId"});
        //cmb2.addItem(new cpr.controls.Item("- 전체 -", 0));
        //for (var i=0; i < dvTopMenu.getRowCount(); i++) {
            //var row = dvTopMenu.getRow(i);
            //cmb2.addItem(new cpr.controls.Item(row.getValue("MENU_NM"), row.getValue("MENU_NO")));
        //}
        //cmb2.value = 0;
        //console.log("dsMenuList", dsMenuList.getRowCount(), dsMenuList.getRow(2).getValue("menuId"));
    
		//util.Control.redraw(app, ["btn1"]);
    });
    
}
