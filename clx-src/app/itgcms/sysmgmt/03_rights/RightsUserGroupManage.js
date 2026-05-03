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
            //util.Control.redraw(app, ["grpList"]);
            //alert("1");
            
            var dsAuthGrp = app.lookup("dsAuthGrp");
            var dsInstituteType = app.lookup("dsInstituteType");
            var dsOrganization = app.lookup("dsOrganization");
            var dsDividingRoles = app.lookup("dsDividingRoles");
            
            for (var i=0; i < dsAuthGrp.getRowCount(); i++) {
                
                var INST_TYPE_SE_CD = dsAuthGrp.getValue(i, "INST_TYPE_SE_CD");
                var INST_NO = dsAuthGrp.getValue(i, "INST_NO");
                
                if (INST_TYPE_SE_CD == null || INST_TYPE_SE_CD == "") {
                    dsAuthGrp.setValue(i, "INST_TYPE_NM", "");
                } else {
                    var row = dsInstituteType.findFirstRow("CMMNS_CD_VALUE == '" + INST_TYPE_SE_CD + "'");
                    dsAuthGrp.setValue(i, "INST_TYPE_NM", row == null ? "" : row.getValue("CMMNS_CD_VALUE_NM"));
                }
                
                //if (INST_NO == null || INST_NO == "") {
                    //dsAuthGrp.setValue(i, "INST_NM", "");
                //} else {
                    //var row = dsOrganization.findFirstRow("INST_NO == '" + INST_NO + "'");
                    //dsAuthGrp.setValue(i, "INST_NM", row == null ? "" : row.getValue("INST_NM"));
                //}

            }
            
            dsAuthGrp.commit();
            
            util.Control.redraw(app, ["btn3", "btn1", "btn2", "btnReset"]);
            
            util.Msg.notify(app, "INF-M001");
        }
    });
    
    
    var vcGrid = app.lookup("grd2");
    var dColumn, hColumn, vaHColumns;
            
    for (var j = 0, jlen = vcGrid.detail.cellCount; j < jlen; j++) {
        dColumn = vcGrid.detail.getColumn(j);
        if (dColumn.columnType == "checkbox" || dColumn.columnType == "rowindex") continue;
        if (dColumn.columnName == null || dColumn.columnName == "") continue;
        
        vaHColumns = vcGrid.header.getColumnByColIndex(dColumn.colIndex, dColumn.colSpan);
        if (vaHColumns) {
            vaHColumns.forEach(function( /* cpr.controls.gridpart.GridColumn */ column) {
                
                // index 컬럼이 아닌 번호, 순번 컬럼 소팅제거
                if (column.getText() != "번호" && column.getText() != "권한 그룹" 
                    && column.getText() != "기관 유형" && column.getText() != "기관" && column.getText() != "역할 구분" ) {
                    column.sortable = false;
                }
                
                //if (column.targetColumnName == null || column.targetColumnName == "") {
                    //column.targetColumnName = dColumn.columnName;
                //}
            });
        }
    }
    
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
        util.Msg.alert(app, "사용자 아이디를 입력해주시기 바랍니다.");
        return;
    }
    
    //var dmMemberId = app.lookup("dmMemberId");
    //dmMemberId.setValue("USER_ID", userId);
        
    util.Submit.send(app, "subSelectUserDetail", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMemberDetail = app.lookup("dmMemberDetail");

            if (dmMemberDetail == null || dmMemberDetail.getValue("USER_ID") == null 
                || dmMemberDetail.getValue("USER_ID") == "") {

                util.Msg.alert(app, "조회된 정보가 없습니다.", null, function(){
					 
					var dmMemberId = app.lookup("dmMemberId");
					var rowData = dsSelectedAuthGrp.getRowData(0);
					
					//app.lookup("cmbUserWork").selectItem(0);
					//util.Control.redraw(app, ["grpList"]);
					//alert("1");
					
					//var grp2 = app.lookup("grpDefInfo");
					//grp2.redraw();
					
					var grpList = app.lookup("grpList");
					
					if (!ValueUtil.isNull(dmMemberDetail.getValue("ENFSN_NO"))) {
						console.log("ENFSN_NO is not null.");
						grpList.getLayout().setRowVisible(0, true);
						grpList.getLayout().setRowVisible(1, false);
						grpList.getLayout().setRowVisible(2, false);
					} else if (!ValueUtil.isNull(dmMemberDetail.getValue("INST_NO"))) {
						console.log("INST_NO is not null.");
						grpList.getLayout().setRowVisible(0, false);
						grpList.getLayout().setRowVisible(1, true);
						grpList.getLayout().setRowVisible(2, false);
					} else if (!ValueUtil.isNull(dmMemberDetail.getValue("YNGBGS_PRTCR_NO"))) {
						console.log("YNGBGS_PRTCR_NO is not null.");
						grpList.getLayout().setRowVisible(0, false);
						grpList.getLayout().setRowVisible(1, false);
						grpList.getLayout().setRowVisible(2, true);
					}
					
					util.Control.redraw(app, ["grpList"]);
					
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
					
					util.Msg.notify(app, "INF-M001");
				 });
            } else {
            
				var dmMemberId = app.lookup("dmMemberId");
				var rowData = dsSelectedAuthGrp.getRowData(0);
				
				//app.lookup("cmbUserWork").selectItem(0);
				//util.Control.redraw(app, ["grpList"]);
				//alert("1");
				
				//var grp2 = app.lookup("grpDefInfo");
				//grp2.redraw();
				
				var grpList = app.lookup("grpList");
				
				if (!ValueUtil.isNull(dmMemberDetail.getValue("ENFSN_NO"))) {
					console.log("ENFSN_NO is not null.");
					grpList.getLayout().setRowVisible(0, true);
					grpList.getLayout().setRowVisible(1, false);
					grpList.getLayout().setRowVisible(2, false);
				} else if (!ValueUtil.isNull(dmMemberDetail.getValue("INST_NO"))) {
					console.log("INST_NO is not null.");
					grpList.getLayout().setRowVisible(0, false);
					grpList.getLayout().setRowVisible(1, true);
					grpList.getLayout().setRowVisible(2, false);
				} else if (!ValueUtil.isNull(dmMemberDetail.getValue("YNGBGS_PRTCR_NO"))) {
					console.log("YNGBGS_PRTCR_NO is not null.");
					grpList.getLayout().setRowVisible(0, false);
					grpList.getLayout().setRowVisible(1, false);
					grpList.getLayout().setRowVisible(2, true);
				}
				
				util.Control.redraw(app, ["grpList"]);
				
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
				
				util.Msg.notify(app, "INF-M001");
			}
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
        util.Msg.alert(app, "사용자를 조회해주시기 바랍니다.");
        return;
    }
    
    var rowCnt = util.DataSet.getRowCount(app, "dsSelectedAuthGrp");
    if (rowCnt == 0) {
        util.Msg.alert(app, "선택된 사용자 권한 그룹 목록이 없습니다.");
        return;
    }
    
    util.Submit.send(app, "savePersonalAuthGrpMapping", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.");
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
    
//    if (ipb4.displayText != null && ipb4.displayText != "") {
//        if (filterStr == "") {
//            filterStr = "INST_NM *= '" + ipb4.displayText + "'";
//        } else {
//            filterStr += " and INST_NM *= '" + ipb4.displayText + "'";
//        }
//    }
    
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


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
   // 버튼권한 처리
   util.Auth.setBtnUseAuth(app, null, null, null, "btnSave");
}


/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    var dmMemberDetail = app.lookup("dmMemberDetail");
    dmMemberDetail.clear();
    
    var dmMemberId = app.lookup("dmMemberId");
    dmMemberId.clear();
    
    util.Control.redraw(app, ["grpDefInfo", "grpSearchConts"]);
    
    var dsSelectedAuthGrp = app.lookup("dsSelectedAuthGrp");
    dsSelectedAuthGrp.clear();
    
    var dsAuthGrp = app.lookup("dsAuthGrp");
    dsAuthGrp.clearFilter();
}

/*
 * "선택" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click2(e){
    var btn3 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/14_address/AddressSingle", "주소록 단일 검색", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            //var txa7 = app.lookup("txa7");
            //txa4.value = dialog.returnValue;
            //txa7.value = JSON.stringify(returnValue.getDatas());
            //console.log("Datas", returnValue.getDatas());
            if (returnValue != null) {
                var userId = returnValue.getValue("USER_ID");
                if (userId != null && userId != "") {
                    app.lookup("ipb1").value = userId;
                }
            }
        }
    }, {"orgCode" : ""});
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var ipb1 = app.lookup("ipb1");
    ipb1.value = "";
    
    var dmMemberDetail = app.lookup("dmMemberDetail");
    dmMemberDetail.clear();
    
    var dmMemberId = app.lookup("dmMemberId");
    dmMemberId.clear();
    
    util.Control.redraw(app, ["grpDefInfo", "grpSearchConts"]);
    
    var dsSelectedAuthGrp = app.lookup("dsSelectedAuthGrp");
    dsSelectedAuthGrp.clear();
    
    var dsAuthGrp = app.lookup("dsAuthGrp");
    dsAuthGrp.clearFilter();
}
