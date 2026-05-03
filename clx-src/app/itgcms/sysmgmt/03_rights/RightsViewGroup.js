/************************************************
 * RightsViewGroup.js
 * Created at 2021. 11. 8. 오후 4:25:45.
 *
 * @author 210616
 ************************************************/



var dvMenu1 = null;
var dvTopMenu = null;

var dataSetRights = new cpr.data.DataSet("dsRights");

var menuId = null;
var header = null;


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

	var dsGroup = app.lookup("ds1");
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

	submission.send().then(function () {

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
		
		var cmb2 = app.lookup("cmb2");
		cmb2.setItemSet(dvTopMenu, {label: "MENU_NM", value: "MENU_NO"});
		
		//console.log("dsMenuList", dsMenuList.getRowCount(), dsMenuList.getRow(2).getValue("menuId"));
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
			"name" : each,
			"info" : each
		});
		if (idx == 0) {
		gridColumns.push({
			"width" : "100px"
		});
		} else if (idx == 1) {
		gridColumns.push({
			"width" : "250px"
		});	
		} else {
		gridColumns.push({
			"width" : "150px"
		});
		}
		gridCellsHeader.push({
			"constraint": {
                "rowIndex": 0,
                "colIndex": idx
            },
            "configurator": function(cell) {
                cell.text = each;
            }
		});
		gridCellsDetail.push({
			"constraint": {
                "rowIndex": 0,
                "colIndex": idx
            },
            "configurator": function(cell) {
                cell.columnName = each;
                //cell.columnName = cell.rowIndex;
                //cell.columnType = "checkbox";
                if (idx >= 2) {
				cell.control = (function() {
					var checkBox_2 = new cpr.controls.CheckBox("cbx11");
					if(checkBox_2.isBindable("value")){
						//cell.
						//for (dataSetRights) {
							//cell.
						//}
						//checkBox_2.bind("value").toDataSet(dataSetRights, each, dataSetRights.);
						checkBox_2.bind("value").toDataColumn(each);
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
	dataSetRights.parseData({
		"columns" : dataSetColumns,
		"rows" : menu
	});
	
	//console.log("dataSetRights", dataSetRights.getRow(2).getRowData());
	//console.log("gridCellsHeader", gridCellsHeader);
	
	var grid = app.lookup("grd1");
	
	grid.init({
		"dataSet" : dataSetRights,
		"columns" : gridColumns,
		"header" : {
				"rows" : [{"height" : "24px"}],
				"cells" : gridCellsHeader
			},
		"detail" : {
				"rows" : [{"height" : "24px"}],
				"cells" : gridCellsDetail
			}
	});

	grid.leftSplit = 2;
	
	//for (var i=0; i < grid.header.getCellIndices(); i++) {
		//grid.header.getColumn(i).style.css("font-size", "10pt");
		//grid.detail.getColumn(i).style.css("font-size", "10pt");
	//}
	
	for (var i=0; i < grid.header.getCellIndices().length; i++) {
		grid.header.getColumn(i).style.css("font-size", "10pt");
	}

	grid.detail.getColumn(0).style.css("font-size", "10pt");
	grid.detail.getColumn(1).style.css("font-size", "10pt");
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
	
	if (e.cellIndex == 1) {
		
		//alert(e.rowIndex);
		
		var voRootIns = app.getRootAppInstance();
		
		voRootIns.openDialog("app/itgcms/sysmgmt/03_rights/RightsManageGroup2", {
			height : 635,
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
			
		//}, function(dialog) {
			//dialog.addEventListener("close", function(e){
				//TODO 닫기 클릭 시 발생할 스크립트를 작성하십시오.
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
