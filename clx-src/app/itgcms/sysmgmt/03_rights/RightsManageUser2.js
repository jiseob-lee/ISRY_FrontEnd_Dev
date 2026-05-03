/************************************************
 * RightManageGroup2.js
 * Created at 2021. 11. 16. 오후 5:58:35.
 *
 * @author 210616
 * @수정로그 : 
 * - 디자인 수정: Kim.MyeongHee 2022-08-01 
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

	// 호스트 앱에서 전달받은 initValue(파라미터)
	var initValue = app.getHost().initValue;

	var tmpArr = initValue.rightIdName.split("|");
	var userId = tmpArr[0];
	var userName = tmpArr[1];
	//alert("rightId : " + rightId);
	var listTitle = app.lookup("comFormTitle");
	
	listTitle.title = userName;
	
	var dmUserId = app.lookup("dmUserId");
	dmUserId.setValue("userId", userId);
	
	util.Submit.send(app, "subUserRights", function(pbSuccess) {
	    if (pbSuccess) {
	        util.Control.redraw(app, ["btn1", "btn2"]);
	        util.Msg.notify(app, "INF-M001");
	    }
	});
	//app.lookup("subUserRights").send();
	
    document.querySelector("#uuid-" + app.lookup("cbx7").uuid + " .cl-unselectable").classList.remove("cl-text");
    document.querySelector("#uuid-" + app.lookup("cbx8").uuid + " .cl-unselectable").classList.remove("cl-text");
    document.querySelector("#uuid-" + app.lookup("cbx9").uuid + " .cl-unselectable").classList.remove("cl-text");
    document.querySelector("#uuid-" + app.lookup("cbx10").uuid + " .cl-unselectable").classList.remove("cl-text");
    document.querySelector("#uuid-" + app.lookup("cbx11").uuid + " .cl-unselectable").classList.remove("cl-text");
    document.querySelector("#uuid-" + app.lookup("cbx12").uuid + " .cl-unselectable").classList.remove("cl-text");
    document.querySelector("#uuid-" + app.lookup("cbx13").uuid + " .cl-unselectable").classList.remove("cl-text");
	
    var vcGrid = app.lookup("grd1");
    var dColumn, hColumn, vaHColumns;
            
    for (var j = 0, jlen = vcGrid.detail.cellCount; j < jlen; j++) {
        dColumn = vcGrid.detail.getColumn(j);
        if (dColumn.columnType == "checkbox" || dColumn.columnType == "rowindex") continue;
        if (dColumn.columnName == null || dColumn.columnName == "") continue;
        
        vaHColumns = vcGrid.header.getColumnByColIndex(dColumn.colIndex, dColumn.colSpan);
        if (vaHColumns) {
            vaHColumns.forEach(function( /* cpr.controls.gridpart.GridColumn */ column) {
                
                // index 컬럼이 아닌 번호, 순번 컬럼 소팅제거
                //if (column.getText() != "번호" && column.getText() != "순번") {
                    column.sortable = false;
                //}
                
                //if (column.targetColumnName == null || column.targetColumnName == "") {
                    //column.targetColumnName = dColumn.columnName;
                //}
            });
        }
    }
	
}


/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onCbx7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    //var cbx7 = e.control;
    
    var cbx7 = app.lookup("cbx7");
    
}


/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx7ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx7 = e.control;
    
    var dsMenuList = app.lookup("dsMenuList");
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        if (dsMenuList.getValue(i, "RIGHT_EXISTS") == "Y") {
            if (cbx7.checked) {
                dsMenuList.setValue(i, "RIGHT_VIEW", "Y");
            } else {
                dsMenuList.setValue(i, "RIGHT_VIEW", "N");
            }
        }
    }
}


/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx8ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx8 = e.control;
    
    var dsMenuList = app.lookup("dsMenuList");
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        if (dsMenuList.getValue(i, "RIGHT_EXISTS") == "Y") {
            if (cbx8.checked) {
                dsMenuList.setValue(i, "RIGHT_INIT", "Y");
            } else {
                dsMenuList.setValue(i, "RIGHT_INIT", "N");
            }
        }
    }
}


/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx9ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx9 = e.control;
    
    var dsMenuList = app.lookup("dsMenuList");
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        if (dsMenuList.getValue(i, "RIGHT_EXISTS") == "Y") {
            if (cbx9.checked) {
                dsMenuList.setValue(i, "RIGHT_CREATE", "Y");
            } else {
                dsMenuList.setValue(i, "RIGHT_CREATE", "N");
            }
        }
    }
}


/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx10ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx10 = e.control;
    
    var dsMenuList = app.lookup("dsMenuList");
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        if (dsMenuList.getValue(i, "RIGHT_EXISTS") == "Y") {
            if (cbx10.checked) {
                dsMenuList.setValue(i, "RIGHT_UPDATE", "Y");
            } else {
                dsMenuList.setValue(i, "RIGHT_UPDATE", "N");
            }
        }
    }
}


/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx11ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx11 = e.control;
    
    var dsMenuList = app.lookup("dsMenuList");
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        if (dsMenuList.getValue(i, "RIGHT_EXISTS") == "Y") {
            if (cbx11.checked) {
                dsMenuList.setValue(i, "RIGHT_DELETE", "Y");
            } else {
                dsMenuList.setValue(i, "RIGHT_DELETE", "N");
            }
        }
    }
}


/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx12ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx12 = e.control;
    
    var dsMenuList = app.lookup("dsMenuList");
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        if (dsMenuList.getValue(i, "RIGHT_EXISTS") == "Y") {
            if (cbx12.checked) {
                dsMenuList.setValue(i, "RIGHT_MANAGE", "Y");
            } else {
                dsMenuList.setValue(i, "RIGHT_MANAGE", "N");
            }
        }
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
    
    var dsMenuList = app.lookup("dsMenuList");
    var dsMenuStr = app.lookup("dsMenuStr");
    
    dsMenuStr.clear();
    
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        
        var rowData = dsMenuList.getRow(i).getRowData();
        
        var rowDataStr = {"menuStr" : rowData["MENU_NO"] + "," 
            + (rowData["RIGHT_VIEW"] == "" ? "N" : rowData["RIGHT_VIEW"]) + ","
            + (rowData["RIGHT_DETAIL"] == "" ? "N" : rowData["RIGHT_DETAIL"]) + "," 
            + (rowData["RIGHT_INIT"] == "" ? "N" : rowData["RIGHT_INIT"]) + "," 
            + (rowData["RIGHT_CREATE"] == "" ? "N" : rowData["RIGHT_CREATE"]) + "," 
            + (rowData["RIGHT_UPDATE"] == "" ? "N" : rowData["RIGHT_UPDATE"]) + "," 
            + (rowData["RIGHT_DELETE"] == "" ? "N" : rowData["RIGHT_DELETE"]) + "," 
            + (rowData["RIGHT_MANAGE"] == "" ? "N" : rowData["RIGHT_MANAGE"]) + ","
            + (rowData["RIGHT_EXISTS"] == "" ? "N" : rowData["RIGHT_EXISTS"])};
        
        dsMenuStr.addRowData(rowDataStr);
    }
    
    util.Submit.send(app, "subSaveUserDetailAuths", function(pbSuccess) {
    //app.lookup("subSaveUserDetailAuths").send().then(function() {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.");
        }
    });
}


/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
}

/*
 * "사용자 그룹 권한 가져오기" 버튼(btnClose2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClose2Click(e){
	var btnClose2 = e.control;
	
	util.Submit.send(app, "subGetUserGroupRights", function(pbSuccess) {
		if (pbSuccess) {
			var dsMenuList = app.lookup("dsMenuList");
			var dataView_1 = new cpr.data.DataView("dv1", dsMenuList);
			dataView_1.parseData({
				"filterCondition": "RIGHT_EXISTS == 'Y'"
			});
			
			if (dataView_1.getRowCount() == 0) {
				util.Msg.alert(app, "그룹 권한이 없습니다.\n저장하지 않으면 반영되지 않습니다.");
			} else {
			    util.Msg.alert(app, "사용자의 그룹 권한 내용을 가져왔습니다.\n저장을 해주셔야 반영이 됩니다.");
			}
		}
	});
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx13ValueChange(e){
    var cbx13 = e.control;
        
    var dsMenuList = app.lookup("dsMenuList");
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        if (dsMenuList.getValue(i, "RIGHT_EXISTS") == "Y") {
            if (cbx13.checked) {
                dsMenuList.setValue(i, "RIGHT_DETAIL", "Y");
            } else {
                dsMenuList.setValue(i, "RIGHT_DETAIL", "N");
            }
        }
    }
}
