/************************************************
 * RightsManageUser.js
 * Created at 2021. 11. 8. 오후 4:23:41.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

var dvMenu1 = null;
var dvTopMenu = null;

var dataSetRights = null;

var menuId = null;
var header = null;

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
		
	//var dataset1 = app.lookup("dsAllMenu");
	//var dataset2 = app.lookup("dsAllMenu2");
	//var dataset3 = app.lookup("dsAllMenu3");
	
	//var grd1 = app.lookup("grd1");
	//var grd2 = app.lookup("grd2");
	//var grd3 = app.lookup("grd3");

	//app.lookup("sub2").send().then(function(input){
		
			//dataset1.copyToDataSet(dataset2);
			//dataset1.copyToDataSet(dataset3);

			//dataset2.commit();
			//dataset3.commit();
						
			// left 메뉴 첫번째 아이템 선택
			//util.SelectCtl.selectItem(app, "grd1", null);
			//alert("1");
			
			//var grd2 = new cpr.controls.Grid("grd2");
			
			//grd1.filter("UP_MENU_ID == null");
			//grd2.filter("UP_MENU_ID == null");
			//grd3.filter("UP_MENU_ID == null");
			
			//alert("2");
	//});
	
	app.lookup("cmb1").value = "id";	
	
	var dsMenuList = null;
	//var grd1 = app.lookup("grd1");
	
	var submission = app.lookup("subMenu");

	submission.addEventListener("submit-done", function(e){
	
		//console.log("responseText", e.control.xhr.responseText); // response값 정상적으로 출력
		//console.log("responseXML", e.control.xhr.responseXML);
		
		var json = JSON.parse(e.control.xhr.responseText);
		
		//console.log("json", json);

		menuId = json.menuId.split("|");
		header = json.header.split("|");
		
		setGrid(json.dsAllMenu);
	});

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
		//cmb2.value = 0;

		var cmb2 = app.lookup("cmb2");
		//cmb2.setItemSet(dvTopMenu, {label: "menuNm", value: "menuId"});
		cmb2.addItem(new cpr.controls.Item("- 전체 -", 0));
		for (var i=0; i < dvTopMenu.getRowCount(); i++) {
			var row = dvTopMenu.getRow(i);
			cmb2.addItem(new cpr.controls.Item(row.getValue("MENU_NM"), row.getValue("MENU_NO")));
		}
		cmb2.value = 0;
				
		//console.log("dsMenuList", dsMenuList.getRowCount(), dsMenuList.getRow(2).getValue("menuId"));
		
		util.Control.redraw(app, ["btn1", "btn2"]);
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
    
	/*	
	for (var i=0; i < ownProps.length; i++) {
		columns.push({
			"name" : ownProps[i],
			"info" : ownProps[i]
		});
		gridColumns.push({
			"width" : "150px"
		});
		gridCellsHeader.push({
			"constraint": {
                "rowIndex": 0,
                "colIndex": i
            },
            "configurator": function(cell) {
                //cell.targetColumnName = ownProps[i];
                //cell.filterable = false;
                //cell.sortable = false;
                cell.text = ownProps[i];
                //cell.text = "ownProps";
            }
		});
		gridCellsDetail.push({
			"constraint": {
                "rowIndex": 0,
                "colIndex": i
            },
            "configurator": function(cell) {
                cell.columnName = ownProps[i];
            }
		});
	}
	*/
	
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
                    cell.control = (function() {

                        var html = new cpr.controls.HTMLSnippet();
                        //html.value = "<input type='checkbox' onclick='checkAll(this.)' />";
                        //html.value = "<input type='checkbox' name='cb' onclick='" + functionStr.replace('"', '\"') + "' />";
                        html.value = "<input type='checkbox' name='cb_2' onclick=\"checkAll_r(this, dataSetRightsGlobal2, menuIdGlobal2, gapGlobal2, grd1Layout2);\" />";

                        html.style.addClass("cl-nodatamsg");
                        html.style.css("vertical-align", "middle");                        
                        
                        return html;
                    })();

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
                }
            }
        });
	});
	/*
	for (var i=0; i < menu.length; i++) {
		var obj = {};
		for (var j=0; j < ownProps.length; j++) {
			columns.push({
				"name" : ownProps[j],
				"info" : ownProps[j]
			});
			obj[ownProps[j]] = menu[i][ownProps[j]];
		}
		rows.push(obj);
	}
	*/
	
	dataSetRights = app.lookup("dsRights");
	
	dataSetRights.parseData({
		"columns" : dataSetColumns,
		"rows" : menu
	});
	
	menuIdGlobal2 = menuId;
    dataSetRightsGlobal2.parseData({
        "columns" : dataSetColumns,
        "rows" : menu
    });
    
	//console.log("dataSetRights", dataSetRights.getRow(2).getRowData());
	//console.log("gridCellsHeader", gridCellsHeader);
	
	var grid = app.lookup("grd1");
	
	grid.init({
		"dataSet" : dataSetRightsGlobal2,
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

    for (var i=0; i < grid.header.getCellIndices().length; i++) {
        grid.header.getColumn(i).style.css("font-size", "10pt");
    }

    grid.detail.getColumn(1).style.css("font-size", "10pt");
    grid.detail.getColumn(2).style.css("font-size", "10pt");
    
    var dsMenuList = app.lookup("dsMenuList");
    
    gapGlobal2 = grid.getColumnLayout().header.length - dsMenuList.getRowCount();
    
    grid.leftSplit = gapGlobal2;

    grd1Layout2 = grid.getColumnLayout();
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
	
	var grd1 = app.lookup("grd1");
	
	grd1.filter("UP_MENU_ID == ''");
}


/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd1SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd1 = e.control;
	
	var selectedRow = grd1.getSelectedRow();
	
	var grdValue = selectedRow.getValue("MENU_NO");
	
	//alert("grdValue : " + grdValue);
	
	//var grd2 = app.lookup("grd2");
	
	/* 필터하기 */
	//grd2.filter("UP_MENU_ID == '" + grdValue + "'");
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
	
	//alert("grdValue : " + grdValue);
	
	//var grd3 = app.lookup("grd3");
	
	/* 필터하기 */
	//grd3.filter("UP_MENU_ID == '" + grdValue + "'");
	
}


/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd3SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd3 = e.control;
	
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb3 = e.control;
	
	var grd1 = app.lookup("grd1");
	
	var url = grd1.getCellValue(grd1.getSelectedRowIndex(), 5);
	
	//alert(url);
	if (url == null || url == "") {
		alert("호출 URL 이 없는 메뉴는 권한을 설정할 수 없습니다.");
		//grd3.setCellValue(grd3.getSelectedRowIndex(), 5, "");
		grd1.revertRowData(grd1.getSelectedRowIndex());
	}
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb4 = e.control;
	
	var grd1 = app.lookup("grd1");
	
	var url = grd1.getCellValue(grd1.getSelectedRowIndex(), 5);
	
	//alert(url);
	if (url == null || url == "") {
		alert("호출 URL 이 없는 메뉴는 권한을 설정할 수 없습니다.");
		//grd3.setCellValue(grd3.getSelectedRowIndex(), 5, "");
		grd1.revertRowData(grd1.getSelectedRowIndex());
	}
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb5 = e.control;
	
	var grd1 = app.lookup("grd1");
	
	var url = grd1.getCellValue(grd1.getSelectedRowIndex(), 5);
	
	//alert(url);
	if (url == null || url == "") {
		alert("호출 URL 이 없는 메뉴는 권한을 설정할 수 없습니다.");
		//grd3.setCellValue(grd3.getSelectedRowIndex(), 5, "");
		grd1.revertRowData(grd1.getSelectedRowIndex());
	}
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb6 = e.control;
	
	var grd1 = app.lookup("grd1");
	
	var url = grd1.getCellValue(grd1.getSelectedRowIndex(), 5);
	
	//alert(url);
	if (url == null || url == "") {
		alert("호출 URL 이 없는 메뉴는 권한을 설정할 수 없습니다.");
		//grd3.setCellValue(grd3.getSelectedRowIndex(), 5, "");
		grd1.revertRowData(grd1.getSelectedRowIndex());
	}
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb7SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb7 = e.control;
	
	var grd1 = app.lookup("grd1");
	
	var url = grd1.getCellValue(grd1.getSelectedRowIndex(), 5);
	
	//alert(url);
	if (url == null || url == "") {
		alert("호출 URL 이 없는 메뉴는 권한을 설정할 수 없습니다.");
		//grd3.setCellValue(grd3.getSelectedRowIndex(), 5, "");
		grd1.revertRowData(grd1.getSelectedRowIndex());
	}
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb8SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb8 = e.control;
	
	var grd1 = app.lookup("grd1");
	
	var url = grd1.getCellValue(grd1.getSelectedRowIndex(), 5);
	
	//alert(url);
	if (url == null || url == "") {
		alert("호출 URL 이 없는 메뉴는 권한을 설정할 수 없습니다.");
		//grd3.setCellValue(grd3.getSelectedRowIndex(), 5, "");
		grd1.revertRowData(grd1.getSelectedRowIndex());
	}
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
		
		//alert(e.rowIndex);
		
		var voRootIns = app.getRootAppInstance();
		
		voRootIns.openDialog("app/sys/RightsManageUser2", {
			height : 635,
			width : 1080
		}, function(dialog){
			
			dialog.ready(function(dialogApp){
				
				// 필요한 경우, 다이얼로그의 앱이 초기화 된 후, 앱 속성을 전달하십시오.
				// 다이얼로그로 전달할 initValue(파라미터);
				dialog.initValue = { "rightIdName" : 
					dataSetRights.getRow(e.rowIndex).getValue("USER_ID") + "|" 
					+ dataSetRights.getRow(e.rowIndex).getValue("USER_NAME")
				};
			});
			
		}).then(function(returnValue) {
			alert(returnValue);
		});
			
		//}, function(dialog) {
			//dialog.addEventListener("close", function(e) {
				var voRtrnVal = e.returnValue;
				//alert(voRtrnVal);
				//alert(dialog.returnValue);
				
				//if (dialog.returnValue != null && dialog.returnValue != "") {
					//var tmpArr = dialog.returnValue.split("|");
					//var rowIndex = grd.getSelectedRowIndex();
					//ds.setValue(rowIndex, "callPage", tmpArr[0]);
					//ds.setValue(rowIndex, "pgmId", tmpArr[1]);
					//ds.commit();
				//}
			//});
		//});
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
	
	var grd1 = app.lookup("grd1");
	
	//grd1.filter("UP_MENU_ID == ''");
	//alert(cmb2.value);
	//console.log("dvMenu1", dvMenu1);
	
	var layout = grd1.getColumnLayout();

	//console.log("layout", layout);
		
	var dsMenuList = app.lookup("dsMenuList");
	
	//console.log("RowCount", dsMenuList.getRowCount());
	
	//console.log("layout", layout.header.length, "dvMenu1", dvMenu1.getRowCount());
	
	for (var i=0; i < dsMenuList.getRowCount(); i++) {
		var topMenuId = dsMenuList.getRow(i).getValue("TOP_MENU_ID");
		var menuId = dsMenuList.getRow(i).getValue("MENU_NO");
		if (cmb2.value != 0 && cmb2.value != topMenuId && cmb2.value != menuId) {
			//grd1.detail.getControl(i + 3).bind("visible").toExpression(false);
			//grd1.setColumnLayout(layout);
			layout.header[i + gapGlobal2].visible = false;
		} else {
			layout.header[i + gapGlobal2].visible = true;
		}
	}

	grd1.setColumnLayout(layout);
	grd1.redraw();
	
	//grd1.detail.getControl(2).bind("visible").toExpression("#grd1.getSelectedRowIndex()==getIndex()? false: true");
	
	grd1Layout2 = layout;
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
    
    dataSetRights.clear();
    
    dataSetRightsGlobal2.copyToDataSet(dataSetRights);
    
    //alert("1");
    //console.log("RowCount", dataSetRights.getRowCount());
    
    //console.log("dataSetRightsGlobal2", dataSetRightsGlobal2.getRow(4).getRowData());
    //console.log("dataSetRights", dataSetRights.getRow(4).getRowData());
    
    util.Submit.send(app, "subSaveUserAuth", function(){
    //app.lookup("subSaveUserAuth").send().then(function() {
        alert("저장되었습니다.");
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
	
	//var dmSearchInfo = app.lookup("dmSearchInfo");
	util.Submit.send(app, "subMenu", function(){
	//app.lookup("subMenu").send().then(function () {
		app.lookup("cmb2").value = 0;
	});
}
