/************************************************
 * RightsManageUserGroup.js
 * Created at 2021. 11. 8. 오후 4:24:16.
 *
 * @author 210616
 ************************************************/


var util = createCommonUtil();


/*
 * "추가" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn1 = e.control;

	var ds1 = app.lookup("dsAuthGrp");
	var ds2 = app.lookup("dsSelectedAuthGrp");
	
	var grd2 = app.lookup("grd2");
	
	if (grd2.getSelectedRowIndex() == -1) {
		return;
	}
	
	var selGroupLabel = grd2.getCellValue(grd2.getSelectedRowIndex(), 1);
	var selGroupValue = grd2.getCellValue(grd2.getSelectedRowIndex(), 2);
	//alert(selGroup);
	
	ds2.addRowData({"AUTHRT_NM": selGroupLabel, "AUTHRT_ID": selGroupValue});
	ds2.commit();
	
	//var findRows = ds2.getRowDataRanged();
	//var filterStr = "";
	//for (var i=0; i < findRows.length; i++) {
		//if (i > 0) {
			//filterStr += " and ";
		//}
		//filterStr += "AUTHRT_ID != '" + findRows[i].AUTHRT_ID + "'";
	//}
	
	//console.log("filterStr", filterStr);
	
	// B컬럼의 값이 3이상인 행만 필터링되도록 합니다.
	//if (filterStr != "") {
		//ds1.setFilter(filterStr);
	//} else {
		//ds1.clearFilter();
	//}
	
	filterDsAuthGrp();
}


/*
 * "삭제 >" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;
	
	var ds1 = app.lookup("dsAuthGrp");
	var ds2 = app.lookup("dsSelectedAuthGrp");
	
	var grd1 = app.lookup("grd1");
	var grd2 = app.lookup("grd2");
	
	if (grd1.getSelectedRowIndex() == -1) {
		return;
	}
	
	ds2.deleteRow(grd1.getSelectedRowIndex());
	ds2.commit();
	
	//var findRows = ds2.getRowDataRanged();
	//var filterStr = "";
	//for (var i=0; i < findRows.length; i++) {
		//if (i > 0) {
			//filterStr += " and ";
		//}
		//filterStr += "AUTHRT_ID != '" + findRows[i].AUTHRT_ID + "'";
	//}
	
	//console.log("filterStr", filterStr);
	
	// B컬럼의 값이 3이상인 행만 필터링되도록 합니다.
	//if (filterStr != "") {
		//ds1.setFilter(filterStr);
	//} else {
		//ds1.clearFilter();
	//}
	
	filterDsAuthGrp();
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.Submit.send(app, "subAuthGrp", function(pbSuccess) {
        if (pbSuccess) {
            //app.lookup("cmbUserWork").selectItem(0);
            //util.Control.redraw(app, ["grp1"]);
            //alert("1");
            
            var dsAuthGrp = app.lookup("dsAuthGrp");
            var dsInstituteType = app.lookup("dsInstituteType");
            var dsOrganization = app.lookup("dsOrganization");
            var dsDividingRoles = app.lookup("dsDividingRoles");
            
            for (var i=0; i < dsAuthGrp.getRowCount(); i++) {
                
                var INST_TYPE_SE_CD = dsAuthGrp.getValue(i, "INST_TYPE_SE_CD");
                var INST_CD = dsAuthGrp.getValue(i, "INST_CD");
                
                if (INST_TYPE_SE_CD == null || INST_TYPE_SE_CD == "") {
                    dsAuthGrp.setValue(i, "INST_TYPE_NM", "");
                } else {
                    var row = dsInstituteType.findFirstRow("CMMNS_CD_VALUE == '" + INST_TYPE_SE_CD + "'");
                    dsAuthGrp.setValue(i, "INST_TYPE_NM", row == null ? "" : row.getValue("CMMNS_CD_VALUE_NM"));
                }
                
                if (INST_CD == null || INST_CD == "") {
                    dsAuthGrp.setValue(i, "INST_NM", "");
                } else {
                    var row = dsOrganization.findFirstRow("INST_CD == '" + INST_CD + "'");
                    dsAuthGrp.setValue(i, "INST_NM", row == null ? "" : row.getValue("INST_NM"));
                }
                
            }
            
            dsAuthGrp.commit();
            
            util.Control.redraw(app, ["btn3", "btn1", "btn2", "btn4"]);
        }
    });
}


/*
 * "조회" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;

    var dmMemberDetail = app.lookup("dmMemberDetail");
    dmMemberDetail.clear();
    
    var dsSelectedAuthGrp = app.lookup("dsSelectedAuthGrp");
    dsSelectedAuthGrp.clear();
    
    var ds1 = app.lookup("dsAuthGrp");
    ds1.clearFilter();
    
    var ipb1 = app.lookup("ipb1");
    var userId = ipb1.value;
    
    if (userId == null || userId == "") {
        alert("사용자 아이디를 입력해주시기 바랍니다.");
        return;
    }
    
    //var dmMemberId = app.lookup("dmMemberId");
    //dmMemberId.setValue("USER_ID", userId);
        
    util.Submit.send(app, "subSelectUserDetail", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMemberId = app.lookup("dmMemberId");
            var rowData = dsSelectedAuthGrp.getRowData(0);
            
            //console.log("USE_BGNG_YMD", rowData == null ? "" : rowData.USE_BGNG_YMD);
            
            dmMemberId.setValue("USE_BGNG_YMD", rowData == null ? "" : rowData.USE_BGNG_YMD);
            dmMemberId.setValue("USE_END_YMD", rowData == null ? "" : rowData.USE_END_YMD);
            
            //app.lookup("cmbUserWork").selectItem(0);
            //util.Control.redraw(app, ["grp1"]);
            //alert("1");
            
            var grp2 = app.lookup("grp2");
            grp2.redraw();
            
            
            //var ds2 = app.lookup("dsSelectedAuthGrp");
            
            //var findRows = ds2.getRowDataRanged();
            //var filterStr = "";
            //for (var i=0; i < findRows.length; i++) {
                //if (i > 0) {
                    //filterStr += " and ";
                //}
                //filterStr += "AUTHRT_ID != '" + findRows[i].AUTHRT_ID + "'";
            //}
            
            //if (filterStr != "") {
                //ds1.setFilter(filterStr);
            //} else {
                //ds1.clearFilter();
            //}
            app.lookup("ipb2").value = "";
            app.lookup("cmb1").value = "";
            app.lookup("ipb4").value = "";
            app.lookup("cmb2").value = "";
            
            filterDsAuthGrp();
        }
    });
}


/*
 * "저장" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;

    var dmMemberDetail = app.lookup("dmMemberDetail");
    var userId = dmMemberDetail.getValue("USER_ID");
    
    if (userId == null || userId == "") {
        alert("사용자를 조회해주시기 바랍니다.");
        return;
    }
    
    util.Submit.send(app, "savePersonalAuthGrpMapping", function(pbSuccess) {
        if (pbSuccess) {
            alert("저장되었습니다.");
        }
    });    
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb2Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb2 = e.control;
    
    filterDsAuthGrp();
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
    
    filterDsAuthGrp();
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb4Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb4 = e.control;
    
    filterDsAuthGrp();
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb5Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb5 = e.control;
    
    filterDsAuthGrp();
}


function filterDsAuthGrp() {
    
    var dsAuthGrp = app.lookup("dsAuthGrp");
    var ds2 = app.lookup("dsSelectedAuthGrp");
    
    var ipb2 = app.lookup("ipb2");
    var cmb1 = app.lookup("cmb1");
    var ipb4 = app.lookup("ipb4");
    var cmb2 = app.lookup("cmb2");
    
    var filterStr = "";
    
    //if (ipb5.displayText != null && ipb5.displayText.trim() != "") {
        
    //}
    //console.log("ipb17", ipb17.value);
    //console.log("ipb17", ipb17.displayText);
    //console.log("ipb18", ipb18.value);

    var findRows = ds2.getRowDataRanged();
    var filterStr = "";
    for (var i=0; i < findRows.length; i++) {
        if (i > 0) {
            filterStr += " and ";
        }
        filterStr += "AUTHRT_ID != '" + findRows[i].AUTHRT_ID + "'";
    }
        
    
    if (ipb2.displayText != null && ipb2.displayText != "") {
        if (filterStr == "") {
            filterStr = "AUTHRT_NM *= '" + ipb2.displayText + "'";
        } else {
            filterStr += " and AUTHRT_NM *= '" + ipb2.displayText + "'";
        }
    }
    
    if (cmb1.value != null && cmb1.value != "") {
        if (filterStr == "") {
            filterStr = "INST_TYPE_SE_CD == '" + cmb1.value + "'";
        } else {
            filterStr += " and INST_TYPE_SE_CD == '" + cmb1.value + "'";
        }
    }
    
    if (ipb4.displayText != null && ipb4.displayText != "") {
        if (filterStr == "") {
            filterStr = "INST_NM *= '" + ipb4.displayText + "'";
        } else {
            filterStr += " and INST_NM *= '" + ipb4.displayText + "'";
        }
    }
    
    //console.log("filterStr", filterStr);
    if (filterStr == "") {
        dsAuthGrp.clearFilter();
    } else {
        dsAuthGrp.setFilter(filterStr);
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

    filterDsAuthGrp();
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
    
    filterDsAuthGrp();
}
