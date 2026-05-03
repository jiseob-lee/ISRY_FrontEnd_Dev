/************************************************
 * MemberDeptManage.js
 * Created at 2021. 11. 26. 오전 9:58:23.
 *
 * @author Song.Young.Il
 ************************************************/

var util = createCommonUtil();


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnSave");
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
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
function onButtonClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var dmOrg = app.lookup("dmOrg");
    if (dmOrg.getValue("orgCode") == null || dmOrg.getValue("orgCode") == "") {
        util.Msg.alert(app, "기관을 선택해주시기 바랍니다.");
        return;
    }
    
    var ds = app.lookup("dsOrgDept");
    
    var rowCount = ds.getRowCount();
    
    var grd1 = app.lookup("grdList");
    
    //console.log("selectedRow", grd1.getSelectedRow());
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    var grd1 = app.lookup("grd1");
    
    util.Submit.send(app, "subMaxDeptCd", function(pbSuccess) {
        if (pbSuccess) {
            var dmMaxDeptCd = app.lookup("dmMaxDeptCd");
            var DEPT_CD = dmMaxDeptCd.getValue("DEPT_CD");
            var newRowData = {
                "DEPT_CD": DEPT_CD, 
                "INST_NO": grd1.getSelectedRow().getValue("INST_NO"), 
                "INST_NM": grd1.getSelectedRow().getValue("INST_NM"),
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
function onButtonClick3(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsOrgDept");
    var grd1 = app.lookup("grdList");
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
    var grd1 = app.lookup("grdList");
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
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    var dsOrgDept = app.lookup("dsOrgDept");
    
    var cnt = dsOrgDept.getConditionalRowCount("DEPT_NM == null or DEPT_NM == ''");
    
    if (cnt > 0) {
        util.Msg.alert(app, "부서명을 입력해주시기 바랍니다.");
        return;
    }
    
    util.Submit.send(app, "subSaveOrgDept", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 //util.Control.redraw(app, ["tre1"]);
				util.Submit.send(app, "subOrgDept", function(){});
			 });
        }
    });
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    
    app.lookup("cmb1").value = "";
    app.lookup("ipb3").value = "";
    
    var grd1 = app.lookup("grd1");
    var ipb3 = app.lookup("ipb3");
    
    grd1.clearFilter();
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd1SelectionChange(e){
    var grd1 = e.control;
    
    var grd1 = app.lookup("grd1");
    var instNo = grd1.getSelectedRow().getValue("INST_NO");
    
    var dmOrg = app.lookup("dmOrg");
    dmOrg.setValue("orgCode", instNo);
        
    util.Submit.send(app, "subOrgDept", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        util.Control.redraw(app, "grpData");
        //alert("1");
    });
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    app.lookup("cmb1").value = "";
    app.lookup("ipb3").value = "";
    
    var grd1 = app.lookup("grd1");
    var ipb3 = app.lookup("ipb3");
    
    grd1.clearFilter();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    var cmb1 = app.lookup("cmb1");
    var grd1 = app.lookup("grd1");
    var ipb3 = app.lookup("ipb3");
    
    var filterStr = "";
    grd1.clearFilter();
    
    if (cmb1.value != null && cmb1.value != "") {
        //tre1.setFilter("UNIT_CODE *= '," + cmb1.value + ",'");
        filterStr = "UNIT_CODE == '" + cmb1.value + "'";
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
        grd1.setFilter(filterStr);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb4Keyup(e){
    var ipb4 = e.control;
    
    if (ipb4.displayText != null && ipb4.displayText.trim() != "") {
        ipb4.value = util.Validator.phoneFormatter(ipb4.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb5Keyup(e){
    var ipb5 = e.control;
    
    if (ipb5.displayText != null && ipb5.displayText.trim() != "") {
        ipb5.value = util.Validator.phoneFormatter(ipb5.displayText, 1);
    }
}
