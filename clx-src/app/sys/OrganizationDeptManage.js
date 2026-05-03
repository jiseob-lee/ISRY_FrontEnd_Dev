/************************************************
 * MemberDeptManage.js
 * Created at 2021. 11. 26. 오전 9:58:23.
 *
 * @author Song.Young.Il
 ************************************************/

var util = createCommonUtil();

/*
 * 트리에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onTre1ItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.Tree
     */
    var tre1 = e.control;
    
    //console.log("tree Selection", tre1.getSelectionFirst().value);
    
    var dmOrg = app.lookup("dmOrg");
    dmOrg.setValue("orgCode", tre1.getSelectionFirst().value);
    
    util.Submit.send(app, "subOrgDept", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        //alert("1");
    });
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var dsOrg = app.lookup("dsOrganization");
    
    util.Submit.send(app, "subOrg", function(pbSuccess) {
        if (pbSuccess) {
            
            var cmb1 = app.lookup("cmb1");
            cmb1.value = "";
            
            //app.lookup("cmbUserWork").selectItem(0);
            
            util.Control.redraw(app, ["tre1", "btn1", "btn2", "btn3", "btn4"]);
            
            //alert("1 : " + dsOrg.getRowCount());
            //console.log(dsOrg.getRowCount());
            //console.log(dsOrg.getRow(0).getRowData());
        }
    });
}


/*
 * "신규" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;

    var ds = app.lookup("dsOrgDept");
    
    var rowCount = ds.getRowCount();
    
    var grd1 = app.lookup("grd2");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    var tre1 = app.lookup("tre1");
    
    util.Submit.send(app, "subMaxDeptCd", function(pbSuccess) {
        if (pbSuccess) {
            var dmMaxDeptCd = app.lookup("dmMaxDeptCd");
            var DEPT_CD = dmMaxDeptCd.getValue("DEPT_CD");
            var newRowData = {
                "DEPT_CD": DEPT_CD, 
                "INST_CD": tre1.getSelectionFirst().value, 
                "INST_NM": tre1.getSelectionFirst().label,
                "DEPT_NM": "",
                "MAIN_TASKWK_CN": "",
                "DEL_YN": "N",
                "SRTNG_SQNCE": 0
            };
            
            if (rowCount == 0) {
                ds.addRowData(newRowData);
            } else {
                ds.insertRowData(rowIndex, true, newRowData);
            }
            
            setListOrder();
        }
    });
}

function setListOrder() {
    var ds = app.lookup("dsOrgDept");
    var rowCount = ds.getRowCount();
    for (var i=0; i < rowCount; i++) {
        ds.setValue(i, "SRTNG_SQNCE", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    ds.commit();
}


/*
 * "삭제" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    var grd1 = app.lookup("grd2");
    var rowIndex = grd1.getSelectedRowIndex();
    ds.deleteRow(rowIndex);
    ds.commit();
    
    setListOrder();
}


/*
 * "위로" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick3(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    var grd1 = app.lookup("grd2");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    
    var newRowData = row.getRowData();
    
    //var newRowData = {
        //"DEPT_CD": row.getValue("DEPT_CD"), 
        //"INST_CD": row.getValue("INST_CD"), 
        //"INST_NM": row.getValue("INST_NM"),
        //"DEPT_NM": row.getValue("DEPT_NM"),
        //"MAIN_TASKWK_CN": row.getValue("MAIN_TASKWK_CN"),
        //"DEL_YN": row.getValue("DEL_YN"),
        //"SRTNG_SQNCE": row.getValue("SRTNG_SQNCE")
    //};
    
    // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
    ds.insertRowData(rowIndex - 1, false, newRowData);
    ds.deleteRow(rowIndex + 1);
    ds.commit();
    
    grd1.selectRows([rowIndex - 1]);
    
    setListOrder();    
    
}


/*
 * "아래로" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick4(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    var grd1 = app.lookup("grd2");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    
    var newRowData = row.getRowData();
    
    //var newRowData = {
        //"DEPT_CD": row.getValue("DEPT_CD"), 
        //"INST_CD": row.getValue("INST_CD"), 
        //"INST_NM": row.getValue("INST_NM"),
        //"DEPT_NM": row.getValue("DEPT_NM"),
        //"MAIN_TASKWK_CN": row.getValue("MAIN_TASKWK_CN"),
        //"DEL_YN": row.getValue("DEL_YN"),
        //"SRTNG_SQNCE": row.getValue("SRTNG_SQNCE")
    //};
        
    ds.insertRowData(rowIndex + 1, true, newRowData);
    ds.deleteRow(rowIndex);
    ds.commit();
        
    grd1.selectRows([rowIndex + 1]);
    
    setListOrder();
    
}


/*
 * "저장" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick5(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
        
    util.Submit.send(app, "subSaveOrgDept", function(pbSuccess) {
        if (pbSuccess) {
            alert("저장되었습니다.");
            //util.Control.redraw(app, ["tre1"]);
            util.Submit.send(app, "subOrgDept", function(){});
        }
    });
    
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb3Keyup(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb3 = e.control;

	//var tre1 = app.lookup("tre1");
	//tre1.clearFilter();
	//tre1.setFilter("INST_NM *= '시'");

	//var dsOrganization = app.lookup("dsOrganization");
	//console.log("filter", dsOrganization.getFilter());
    //tre1.clearFilter();
	//if (ipb3.displayText != null && ipb3.displayText != "") {
		//console.log(ipb3.displayText);
    	//tre1.setFilter("INST_NM *= '" + ipb3.displayText + "'");
    //}
    
    var tre1 = app.lookup("tre1");
    //var ipb3 = app.lookup("ipb3");
    var cmb1 = app.lookup("cmb1");
    
    var filterStr = "";
    tre1.clearFilter();
    
    if (cmb1.value != null && cmb1.value != "") {
        //tre1.setFilter("UNIT_CODE *= '," + cmb1.value + ",'");
        filterStr = "UNIT_CODE *= '," + cmb1.value + ",'";
    }
    
    if (ipb3.displayText != null && ipb3.displayText != "") {
        //console.log(ipb3.displayText);
        //tre1.setFilter("INST_NM *= '" + ipb3.displayText + "'");
        if (filterStr == "") {
            filterStr = "INST_NM *= '" + ipb3.displayText + "'";
        } else {
            filterStr += " and INST_NM *= '" + ipb3.displayText + "'";
        }
    }
    
    if (filterStr != "") {
        tre1.setFilter(filterStr);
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
    
    var tre1 = app.lookup("tre1");
    var ipb3 = app.lookup("ipb3");
    
    var filterStr = "";
    tre1.clearFilter();
    
    if (cmb1.value != null && cmb1.value != "") {
        //tre1.setFilter("UNIT_CODE *= '," + cmb1.value + ",'");
        filterStr = "UNIT_CODE *= '," + cmb1.value + ",'";
    }
    
    if (ipb3.displayText != null && ipb3.displayText != "") {
        //console.log(ipb3.displayText);
        //tre1.setFilter("INST_NM *= '" + ipb3.displayText + "'");
        if (filterStr == "") {
            filterStr = "INST_NM *= '" + ipb3.displayText + "'";
        } else {
            filterStr += " and INST_NM *= '" + ipb3.displayText + "'";
        }
    }
    
    if (filterStr != "") {
        tre1.setFilter(filterStr);
    }
}
