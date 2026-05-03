/************************************************
 * MenuButtons.js
 * Created at 2021. 11. 2. 오후 10:03:55.
 *
 * @author jisblee
 ************************************************/

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function(){
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return "";
};



/*
 * "매핑" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn3 = e.control;

	/** @type cpr.data.DataSet */ 
	var ds = app.getAppProperty("ds");
	
	/** @type cpr.controls.Grid */ 
	var grd = app.getAppProperty("grd");
	
	var voRootIns = app.getRootAppInstance();
	
	voRootIns.openDialog("app/itgcms/sysmgmt/01_pgmenu/ProgramList", {
		height : 435,
		width : 680
	}, function(dialog) {
		dialog.addEventListener("close", function(e){
			//TODO 닫기 클릭 시 발생할 스크립트를 작성하십시오.
			var voRtrnVal = e.returnValue;
			//alert(voRtrnVal);
			//alert(dialog.returnValue);
			
			var rowIndices = grd.getSelectedRowIndices();
			
			ds.setValue(rowIndices[0], "CALL_PAGE", dialog.returnValue);
	
			ds.commit();
						
			//var juso = app.lookup("juso");
			//juso.value = dialog.returnValue;
		});
	});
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
	var ds = app.getAppProperty("ds");
	
	/** @type cpr.controls.Grid */ 
	var grd = app.getAppProperty("grd");
	
	var rowCount = ds.getRowCount();
	
	console.log("rowCount", rowCount);
	
	var rowIndices = grd.getSelectedRowIndices();
	
	console.log("rowIndices", rowIndices);
	
	if (rowIndices[0] == 0) {
		return;
	}
	
	var row = ds.getRow(rowIndices[0]);
	
	var newRowData =
		{
			"MENU_ID": row.getValue("MENU_ID"),
			"MENU_NM": row.getValue("MENU_NM"),
			"CALL_PAGE": row.getValue("CALL_PAGE"),
			"UP_MENU_ID": row.getValue("UP_MENU_ID"),
			"ICON": row.getValue("ICON"),
			"MENU_LVL": row.getValue("MENU_LVL"),
			"DESC": row.getValue("DESC"),
			"USE_YN": row.getValue("USE_YN")
		};
			
	// 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
	ds.insertRowData(rowIndices[0] - 1, false, newRowData);

	ds.deleteRow(rowIndices[0] + 1);
	
	ds.commit();
	
	grd.selectRows([rowIndices[0] - 1]);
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
	var ds = app.getAppProperty("ds");
	
	/** @type cpr.controls.Grid */ 
	var grd = app.getAppProperty("grd");
	
	var rowCount = ds.getRowCount();
	
	console.log("rowCount", rowCount);
	
	var rowIndices = grd.getSelectedRowIndices();
	
	console.log("rowIndices", rowIndices);
	
	if (rowIndices[0] + 1 == rowCount) {
		return;
	}
	
	var row = ds.getRow(rowIndices[0]);
	
	var newRowData =
		{
			"MENU_ID": row.getValue("MENU_ID"),
			"MENU_NM": row.getValue("MENU_NM"),
			//"MENU_NM": "test",
			"CALL_PAGE": row.getValue("CALL_PAGE"),
			"UP_MENU_ID": row.getValue("UP_MENU_ID"),
			"ICON": row.getValue("ICON"),
			"MENU_LVL": row.getValue("MENU_LVL"),
			"DESC": row.getValue("DESC"),
			"USE_YN": row.getValue("USE_YN")
		};
			
	// 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
	ds.insertRowData(rowIndices[0] + 2, true, newRowData);

	ds.deleteRow(rowIndices[0]);
	
	ds.commit();
	
	grd.selectRows([rowIndices[0] + 1]);	
}


/*
 * "삭제" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;
	
	/** @type cpr.data.DataSet */ 
	var ds = app.getAppProperty("ds");
	
	/** @type cpr.controls.Grid */ 
	var grd = app.getAppProperty("grd");
	
	var rowIndices = grd.getSelectedRowIndices();
	
	ds.deleteRow(rowIndices[0]);
	
	ds.commit();
	
}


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
	var ds = app.getAppProperty("ds");
	
	/** @type cpr.controls.Grid */ 
	var grd = app.getAppProperty("grd");
	
	ds.addRow();

	ds.commit();	
}
