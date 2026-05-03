/************************************************
 * RightsManageGroup.js
 * Created at 2021. 11. 8. 오후 4:23:27.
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
	
	//app.lookup("sub2").send();

	/*		
	var dataset1 = app.lookup("dsAllMenu");
	var dataset2 = app.lookup("dsAllMenu2");
	var dataset3 = app.lookup("dsAllMenu3");
	
	var grd1 = app.lookup("grd1");
	var grd2 = app.lookup("grd2");
	var grd3 = app.lookup("grd3");

	app.lookup("sub2").send().then(function(input){
		
			dataset1.copyToDataSet(dataset2);
			dataset1.copyToDataSet(dataset3);

			dataset2.commit();
			dataset3.commit();
						
			// left 메뉴 첫번째 아이템 선택
			//util.SelectCtl.selectItem(app, "grd1", null);
			//alert("1");
			
			//var grd2 = new cpr.controls.Grid("grd2");
			
			grd1.filter("UP_MENU_ID == null");
			grd2.filter("UP_MENU_ID == null");
			grd3.filter("UP_MENU_ID == null");
			
			//alert("2");
	});
	*/

	var dsMenuList = null;
	var grd1 = app.lookup("grd1");
	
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
		
		var cmb2 = app.lookup("cmb2");
		//cmb2.setItemSet(dvTopMenu, {label: "menuNm", value: "menuId"});
		cmb2.addItem(new cpr.controls.Item("- 전체 -", 0));
		for (var i=0; i < dvTopMenu.getRowCount(); i++) {
			var row = dvTopMenu.getRow(i);
			cmb2.addItem(new cpr.controls.Item(row.getValue("MENU_NM"), row.getValue("MENU_NO")));
		}
		cmb2.value = 0;
		//console.log("dsMenuList", dsMenuList.getRowCount(), dsMenuList.getRow(2).getValue("menuId"));
	
	   util.Control.redraw(app, ["btn1"]);
	});
	
	//var menuNmArr = new Array();
	
	//app.lookup("subMenu").send().then(function(input){
	
		//var columnLayoutArr = new Array();
		//var headerArr = new Array();
		//var detailArr = new Array();
		
		//var colIndex = grd1.getColumnLayout().header.length;
			
		//for (var j=0; j < dsGroup.getRowCount(); j++) {
		
			//for (var i=0; i < dvMenu1.getRowCount(); i++) {
				
				//var menuNm = dvMenu1.getRow(i).getValue("menuNm");
				//var menuId = dvMenu1.getRow(i).getValue("menuId");
				
				//menuNmArr.push(menuNm);
				
				//console.log("menuNm", menuNm, "menuId", menuId);
				
				/*
				var columnLayout = {
						width: "100px"
					};
				
				var header = {
					constraint: {
						rowIndex : 0,
						colIndex : colIndex + i
					},
					configurator: function(cell) {
						cell.text = menuNm;
					}
				};
				
				var detail = {
					constraint: {
						rowIndex : 0,
						colIndex : colIndex + i
					},
					configurator: function(cell){
						cell.columnName = menuNm;
						cell.control = (function() {
							var checkBox_2 = new cpr.controls.CheckBox("cbx11");
							if(checkBox_2.isBindable("value")){
								checkBox_2.bind("value").toDataColumn("useYn");
							}
							checkBox_2.style.addClass("cl-nodatamsg");
							return checkBox_2;
						})();
						cell.style.addClass("cl-nodatamsg");
					}
				};
				*/
				
				//grd1.addColumn({
					//columnLayout: columnLayout,
					//header : header,
					//detail: detail
				//});
				
				//headerArr.push(header);
				//detailArr.push(detail);
				//columnLayoutArr.push(columnLayout);
				
				//grd1.addColumn({
					//columnLayout: [{
						//width: "150px"
					//}],
					//header : [{
						//constraint: {
							//rowIndex : 0,
							//colIndex : colIndex + i
						//},
						//configurator: function(cell){
							//cell.text = menuNm;
						//}
					//}],
					// detail에 comboBox가 배치된 컬럼을 생성합니다.
					//detail: [{
						//constraint: {
							//rowIndex : 0,
							//colIndex : colIndex + i
						//},
						//configurator: function(cell){
							//cell.columnName = "useYn";
							//cell.control = (function(){
								//var inputBox_2 = new cpr.controls.InputBox("ipb10");
								//if (inputBox_2.isBindable("value")) {
									//inputBox_2.bind("value").toDataColumn("value1");
								//}
								//return inputBox_2;
							//})
							
							//cell.control = (function() {
								//var output = new cpr.controls.Output();
								//output.value = "123";
								//return output;
							//})();
							
							
							//cell.control = (function() {
								
								//var comboBox_1 = new cpr.controls.ComboBox("cmb1");
								//if(comboBox_1.isBindable("value")){
									//comboBox_1.bind("value").toDataColumn(menuId);
								//}
								//return comboBox_1;
								//var checkBox_2 = new cpr.controls.CheckBox("cbx11");
								//if(checkBox_2.isBindable("value")){
									//checkBox_2.bind("value").toDataSet(dvMenu1, "useYn", i);
									//checkBox_2.bind("trueValue").toExpression("Y");
									//checkBox_2.bind("falseValue").toExpression("N");
								//}
								//checkBox_2.iconAlign = "center";
								//checkBox_2.style.bind("align").toExpression("center");
								//checkBox_2.style.bind("text-align").toExpression("center");
								//checkBox_2.style.bind("background-position").toExpression("center center");
								//checkBox_2.value = "Y";
								//checkBox_2.trueValue = "Y";
								//checkBox_2.falseValue = "N";
								//checkBox_2.checked = true;
								//checkBox_2.style.addClass("cl-nodatamsg");
								//return checkBox_2;
							//})();
							
							//cell.style.bind("text-align").toExpression("center");
							
							//cell.style.addClass("cl-nodatamsg");
						//}
					//}]
				//});

			//}
		//}
		
		
		//alert(colIndex);
		
		//var voCell = grd1.detail.getColumn(2); //column1
		//voCell.style.bind("background-color").toExpression("red");
		//voCell.style.bind("background-color").toExpression("yellow");
		//voCell.style.bind("text-align").toExpression("center");
		//voCell.style.bind("background-position").toExpression("center center");
		
		//var voCell1 = grd1.detail.getColumn(3); //column1
		//voCell.style.bind("background-color").toExpression("red");
		//voCell1.style.bind("background-color").toExpression("yellow");
		//voCell1.style.bind("text-align").toExpression("center");
		//voCell1.style.bind("background-position").toExpression("center center");
		
		//var voCell2 = grd1.detail.getColumn(4); //column1
		//voCell.style.bind("background-color").toExpression("red");
		//voCell2.style.bind("background-color").toExpression("yellow");
		//voCell2.style.bind("text-align").toExpression("center");
		//voCell2.style.bind("background-position").toExpression("center center");


		//console.log("headerArr", headerArr);
		
		//grd1.addColumn({
			//columnLayout: columnLayoutArr,
			//header : headerArr,
			//detail: detailArr
		//});
		
		/*
		grd1.addColumn({
			columnLayout: [{
				width: "100px"
			}],
			header : [{
				constraint: {
					rowIndex : 0,
					colIndex : 3
				},
				configurator: function(cell){
					cell.text = "value1";
				}
			}],
			// detail에 comboBox가 배치된 컬럼을 생성합니다.
			detail: [{
				constraint: {
					rowIndex : 0,
					colIndex : 3
				},
				configurator: function(cell){
					cell.columnName = "value1";
					//cell.control = (function(){
						//var inputBox_2 = new cpr.controls.InputBox("ipb10");
						//if (inputBox_2.isBindable("value")) {
							//inputBox_2.bind("value").toDataColumn("value1");
						//}
						//return inputBox_2;
					//})
					
					//cell.control = (function() {
					//var output = new cpr.controls.Output();
					//output.value = "123";
					//return output;
					//})();
					
					cell.control = (function() {
						
						//var comboBox_1 = new cpr.controls.ComboBox("cmb1");
						//if(comboBox_1.isBindable("value")){
							//comboBox_1.bind("value").toDataColumn(menuId);
						//}
						//return comboBox_1;
						var checkBox_2 = new cpr.controls.CheckBox("cbx11");
						if(checkBox_2.isBindable("value")){
							checkBox_2.bind("value").toDataColumn("useYn");
						}
						//checkBox_2.iconAlign = "center";
						//checkBox_2.style.bind("align").toExpression("center");
						//checkBox_2.style.bind("text-align").toExpression("center");
						//checkBox_2.style.bind("background-position").toExpression("center center");
						checkBox_2.style.addClass("cl-nodatamsg");
						return checkBox_2;
					})();
					//cell.style.bind("text-align").toExpression("center");
					cell.style.addClass("cl-nodatamsg");
				}
			}]
		});
		*/
		
		//grd1.redraw();
		
	//});
}

//function checkTest() {
	//alert("1");
	//var elements = document.getElementsByName(idx.name);
	
	//for (var i=0; i < elements.length; i++) {
		//if (elements[i] == idx) {
			//alert(i);
			//break;
		//}
	//}
//}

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
	
	
	//var functionStr = '' +
		//' var elements = document.getElementsByName(this.name); ' +
		//' var idx = -1; ' +
		//' for (var i=0; i < elements.length; i++) { ' +
		//' 	if (elements[i] == this) { ' +
		//'		idx = i; ' +
		//'		break; ' +
		//'	} ' +
		//' } ' +
		//' if (idx > -1) { ' +
		//'	for (var i=0; i < menuId.length; i++) { ' +
		//'		dataSetRights.setValue(idx, menuId[i], "Y"); ' +
		//'	} ' +
		//' } ' +
	//+ '';
	
	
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
					cell.control = (function() {
						//var checkBox_2 = new cpr.controls.CheckBox("cbx110");
						//if(checkBox_2.isBindable("value")){
							//cell.
							//for (dataSetRights) {
								//cell.
							//}
							//checkBox_2.bind("value").toDataSet(dataSetRights, each, dataSetRights.);
							//checkBox_2.bind("value").toDataColumn(each);
						//}
						
						//checkBox_2.addEventListener("click", function(e) {
							//var checkbox = app.lookup("cbx110");
							//alert(exp://#cbx110.length);
							//alert(checkBox_2.value);
							//alert("cell.rowIndex : " + cell.rowIndex);
							//alert(checkBox_2.checked);
							//for (var i=3; i < columns.length; i++) {
								//var checkbox3 = app.lookup("cbx11" + i + "" + cell.rowIndex);
								//checkbox3.checked = checkBox_2.checked;
							//}
						//});
						
						//checkBox_2.trueValue = "Y";
						//checkBox_2.falseValue = "N";
						//checkBox_2.style.addClass("cl-nodatamsg");
						//return checkBox_2;
						var html = new cpr.controls.HTMLSnippet();
						//html.value = "<input type='checkbox' onclick='checkAll(this.)' />";
						//html.value = "<input type='checkbox' name='cb' onclick='" + functionStr.replace('"', '\"') + "' />";
						html.value = "<input type='checkbox' name='cb_1' onclick='checkAll_r(this, dataSetRightsGlobal1, menuIdGlobal1, gapGlobal1, grd1Layout1);' />";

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
		//"columns" : menuId,
		"rows" : menu
	});

	menuIdGlobal1 = menuId;
	dataSetRightsGlobal1.parseData({
		"columns" : dataSetColumns,
		//"columns" : menuId,
		"rows" : menu
	});
	
	
	//console.log("menu", menu);
	//console.log("menuId", menuId);
	//console.log("menuIdGlobal1", menuIdGlobal1);
	//console.log("dataSetColumns", dataSetColumns);
	//console.log("dataSetRights", dataSetRights.getRow(2).getRowData());
	//console.log("dataSetRightsGlobal1", dataSetRightsGlobal1.getRow(4).getRowData());
	//console.log("gridCellsHeader", gridCellsHeader);
	
	var grid = app.lookup("grd1");
	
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
    
    //var layout = grd1.getColumnLayout();
    
    //layout.header[1].visible = false;
    
    //grd1.setColumnLayout(layout);
	//grd1.redraw();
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
	
	//checkCallPage("grd3");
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
	
	//alert("cellIndex : " + e.cellIndex + "\nrowIndex : " + e.rowIndex + "\nAUTHRT_ID : " + dataSetRights.getRow(e.rowIndex).getValue("AUTHRT_ID"));
	
	if (e.cellIndex == 2) {
		
		//alert(e.rowIndex);
		
		var voRootIns = app.getRootAppInstance();
		
		voRootIns.openDialog("app/sys/RightsManageGroup2", {
			height : 635,
			width : 1080
		}, function(dialog){
			
			dialog.ready(function(dialogApp){
				
				// 필요한 경우, 다이얼로그의 앱이 초기화 된 후, 앱 속성을 전달하십시오.
				// 다이얼로그로 전달할 initValue(파라미터);
				dialog.initValue = { "rightIdName" : 
					dataSetRightsGlobal1.getRow(e.rowIndex).getValue("AUTHRT_ID") + "|" 
					+ dataSetRightsGlobal1.getRow(e.rowIndex).getValue("AUTHRT_NM")
				};
			});
			
		}).then(function(returnValue) {
			alert(returnValue);
		});
			
		//}, function(dialog) {
			//dialog.addEventListener("close", function(e){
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
	
	dataSetRightsGlobal1.copyToDataSet(dataSetRights);
	
	//alert("1");
	//console.log("RowCount", dataSetRights.getRowCount());
	
	//console.log("dataSetRightsGlobal1", dataSetRightsGlobal1.getRow(4).getRowData());
	//console.log("dataSetRights", dataSetRights.getRow(4).getRowData());
	
	util.Submit.send(app, "subSaveGrpAuth", function(pbSuccess) {
	//app.lookup("subSaveGrpAuth").send().then(function() {
        if (pbSuccess) {
		  alert("저장되었습니다.");
		}
	});
	
	//console.log("dataSetRightsGlobal1", dataSetRightsGlobal1.getRow(3).getRowData());
}
