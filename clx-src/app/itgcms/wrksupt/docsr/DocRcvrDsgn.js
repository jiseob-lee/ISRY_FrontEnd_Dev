/************************************************
 * @파일명 : DocRcvrDsgn.js
 * @프로그램명 :  
 * @작성자 : Park.Kyu.Young
 * @작성일자: 2022. 5. 2. 오후 03:15:34
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
var util = createCommonUtil();

/*
 * 트리에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onTre1ItemClick( /* cpr.events.CItemEvent */ e) {
    /** 
     * @type cpr.controls.Tree
     */
    var tre1 = e.control;
    
    var dmOrg = app.lookup("dmOrg");
    dmOrg.setValue("orgCode", tre1.getSelectionFirst().value);
    
    
    util.Submit.send(app, "subOrgDept", function() {
        //app.lookup("cmbUserWork").selectItem(0);
        util.Control.redraw(app, "grpData");
        
        //app.lookup("grdList1").getRowData()
    });
    
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
    
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnSave");
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var dsOrg = app.lookup("dsOrganization");
    
    util.Submit.send(app, "subOrg", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            var cmb1 = app.lookup("cmb1");
            cmb1.value = "";
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/*
 * "신규" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    
    var rowCount = ds.getRowCount();
    
    var grd1 = app.lookup("grdList");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    var tre1 = app.lookup("tre1");
    
    util.Submit.send(app, "subMaxDeptCd", function(pbSuccess) {
        if (pbSuccess) {
            var dmMaxDeptCd = app.lookup("dmMaxDeptCd");
            var DEPT_CD = dmMaxDeptCd.getValue("DEPT_CD");
            var newRowData = {
                "DEPT_CD": DEPT_CD,
                "INST_NO": tre1.getSelectionFirst().value,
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
    for (var i = 0; i < rowCount; i++) {
        ds.setValue(i, "SRTNG_SQNCE", i + 1);
    }
    ds.commit();
}

/*
 * "삭제" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick2( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    ds.deleteRow(rowIndex);
    ds.commit();
    
    setListOrder();
}

/*
 * "위로" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick3( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    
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
function onButtonClick4( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    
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
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb3Keyup( /* cpr.events.CKeyboardEvent */ e) {
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb3 = e.control;
    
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
function onCmb1SelectionChange( /* cpr.events.CSelectionEvent */ e) {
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
 * "확인" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    var grdList = app.lookup("grdList");
    var grdList2 = app.lookup("grdList2");
    
    var vaChkRowIdx = grdList.getCheckRowIndices();
    
    var grdList2Cnt = grdList2.getDataRowCount();
    
    if(grdList2Cnt == 0) {
        app.close();
    } else {
        var vaReturnVal = [];
        
        for(var idx=0;idx<grdList2Cnt;idx++){
            var voObj = {};
            
            voObj["name"] = grdList2.dataSet.getValue(idx, "FLNM");
            voObj["email"] = grdList2.dataSet.getValue(idx, "EML_ADDR");
            voObj["userId"] = grdList2.dataSet.getValue(idx, "USER_ID");
            
            vaReturnVal.push(voObj);
        }
        app.close(vaReturnVal); 
    }   
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e) {
    var btnReset = e.control;
    
    app.lookup("cmb1").value = "";
    app.lookup("ipb3").value = "";
    
    var tre1 = app.lookup("tre1");
    var ipb3 = app.lookup("ipb3");
    
    tre1.clearFilter();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var data = app.lookup("grdList").getSelectedRow().getRowData();
    var ds2 = app.lookup("dsOrgDept1");
    var grdList1 = app.lookup("grdList1");
    
    var sel1 = grdList1.getCellValue(grdList1.getSelectedRowIndex(), 1);
    var sel2 = grdList1.getCellValue(grdList1.getSelectedRowIndex(), 2);
    var sel3 = grdList1.getCellValue(grdList1.getSelectedRowIndex(), 3);
    var sel4 = grdList1.getCellValue(grdList1.getSelectedRowIndex(), 4);
    // ds2.addRowData({"AUTHRT_NM": selGroupLabel, "AUTHRT_ID": selGroupValue});
    ds2.addRowData({
        "INST_NM": sel1,
        "DEPT_NM": sel2,
        "FLNM": sel3,
        "EML_ADDR": sel4
    });
    
    ds2.commit();
    
    
    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid2Insert(e){
    var comBtnGrid2 = e.control;
    
    var vaChkRowIdx = app.lookup("grdList").getCheckRowIndices();
    //var sample = app.lookup("grdList").get
    
    if(vaChkRowIdx.length > 0){
        vaChkRowIdx.forEach(function(idx){
        	var voRowData = app.lookup("grdList").getRow(idx).getRowData();
        	app.lookup("grdList2").insertRowData(0, true, voRowData);
        });
        
    }
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick2(e){
    var grdList = e.control;
    
    var vaChkRowIdx = app.lookup("grdList").getSelectedRowIndex();
    
    if(vaChkRowIdx != -1){
        //vaChkRowIdx.forEach(function(idx){
        var voRowData = app.lookup("grdList").getRow(vaChkRowIdx).getRowData();
        app.lookup("grdList2").insertRowData(0, true, voRowData);
        app.lookup("grdList").deleteRow(vaChkRowIdx, true);
        
        //app.lookup("grdList2").revertRowData(rowIndex);
           
        //app.lookup("grdList"). = true;
        //});
        
    }
    
    var grdList2 = app.lookup("grdList2");
    var vaRowCnt = app.lookup("grdList2").getDataRowCount();
    for (var i=0;i<vaRowCnt;i++){
        var text = grdList2.dataSet.getValue(i, "DEPT_NM");
        var text1 = grdList2.dataSet.getValue(i, "FLNM");
        var text2 = grdList2.dataSet.getValue(i, "INST_NM");
    }
    
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdList2RowDblclick(e){
    var grdList2 = e.control;
    
    var vaChkRowIdx = app.lookup("grdList2").getSelectedRowIndex();
    
    if(vaChkRowIdx != -1){
        //vaChkRowIdx.forEach(function(idx){
        //var voRowData = app.lookup("grdList").getRow(vaChkRowIdx).getRowData();
        //app.lookup("grdList2").insertRowData(0, true, voRowData);
        app.lookup("grdList2").deleteRow(vaChkRowIdx, true);
    }
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGridSave(e){
    var comBtnGrid = e.control;
    var vaChkRowIdx = app.lookup("grdList").getCheckRowIndices();
    
    if(vaChkRowIdx.length > 0) {
        vaChkRowIdx.forEach(function(idx){
            var voRowData = app.lookup("grdList").getRow(idx).getRowData();
            app.lookup("grdList2").insertRowData(0, true, voRowData);
            app.lookup("grdList").deleteRow(idx, true);
        });
    }
}

/*
 * 트리에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onTre1Dblclick(e){
    var tre1 = e.control;
    
    var dmOrg = app.lookup("dmOrg");
    dmOrg.setValue("orgCode", tre1.getSelectionFirst().value);
    
    util.Control.redraw(app, "grpData");
    
    var dsOrgDeptCnt = util.DataSet.getRowCount(app, "dsOrgDept");
    for (var i=0;i<dsOrgDeptCnt;i++) {
        // var voRowData = app.lookup("grdList").getRow(i).getRowData();
        var voRowData = app.lookup("dsOrgDept").getRow(0).getRowData();
        app.lookup("grdList2").insertRowData(0, true, voRowData);
        app.lookup("dsOrgDept").deleteRow(0, true);
    }
    
}
