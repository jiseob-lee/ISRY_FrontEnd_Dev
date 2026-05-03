/************************************************
 * @파일명 : UserUnitSystem.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 5. 오후 5:05:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var dsWorkerUnitSystem = app.lookup("dsWorkerUnitSystem");
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        //console.log("voInitValue", voInitValue);
        //console.log("rowDatas", voInitValue["rowDatas"]);
        var rowDatas = voInitValue["rowDatas"];
        if (rowDatas != null && rowDatas.length > 0) {
            for (var i=0; i < rowDatas.length; i++) {
                dsWorkerUnitSystem.addRowData(rowDatas[i]);
            }
        }
        dsWorkerUnitSystem.commit();
        //util.Control.redraw(app, paCtlId);
    }
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
	        var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
	        var dsOrgRegion = app.lookup("dsOrgRegion");
	        
	        var rowDatas = dsOrgRegion.getRowDataRanged();
	        //console.log("rowDatas.length", rowDatas.length);
	        var arrTmp = new Array();
	        for (var i = 0; i < rowDatas.length; i++) {
	            if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
	                var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
	                //console.log("newRowData", newRowData);
	                dsOrgRegionSido.pushRowData(newRowData);
	                dsOrgRegionSido.commit();
	                arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
	            }
	        }
			
			var cmb1 = app.lookup("cmb1");
			cmb1.value = "";
			var cmb2 = app.lookup("cmb2");
			cmb2.value = "";
			var cmb3 = app.lookup("cmb3");
			cmb3.value = "";
			var cmb4 = app.lookup("cmb4");
			cmb4.value = "";
			var cmb5 = app.lookup("cmb5");
			cmb5.value = "";
	
			var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
			var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
			var dsOrgDept = app.lookup("dsOrgDept");
			dsOrgRegionSgg.clear();
			dsOrgRegionSido.clear();
			dsOrgDept.clear();
			
			var dsOrganization = app.lookup("dsOrganization");
			dsOrganization.setFilter("INST_NM == ''");
			
			util.Control.redraw(app, ["grd1"]);
        }
    });
}

/*
 * "초기화" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	var cmb1 = app.lookup("cmb1");
	cmb1.value = "";
	var cmb2 = app.lookup("cmb2");
	cmb2.value = "";
	var cmb3 = app.lookup("cmb3");
	cmb3.value = "";
	var cmb4 = app.lookup("cmb4");
	cmb4.value = "";
	var cmb5 = app.lookup("cmb5");
	cmb5.value = "";
	
	var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
	var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
	var dsOrgDept = app.lookup("dsOrgDept");
	dsOrgRegionSgg.clear();
	dsOrgRegionSido.clear();
	dsOrgDept.clear();
	
	var dsOrganization = app.lookup("dsOrganization");
	dsOrganization.setFilter("INST_NM == ''");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
	var cmb1 = e.control;
	
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("unitSystem", cmb1.value);
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {

			var dsOrganization = app.lookup("dsOrganization");
            
            dsOrganization.clearFilter();
            
            var insertRow = dsOrganization.insertRow(dsOrganization.getRowCount() == 0 ? 0 : dsOrganization.getRowCount() - 1);
            var newRowData = {
                "INST_NO": "0",
                "INST_NM": "- 해당 사항 없음 -"
            };
            insertRow.setRowData(newRowData);
            
            var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
            var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
            var dsOrgRegion = app.lookup("dsOrgRegion");
            
            dsOrgRegionSido.clear();
            dsOrgRegionSgg.clear();
            
            var rowDatas = dsOrgRegion.getRowDataRanged();
            //console.log("rowDatas.length", rowDatas.length);
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    //console.log("newRowData", newRowData);
                    dsOrgRegionSido.pushRowData(newRowData);
                    dsOrgRegionSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
    
            var cmb2 = app.lookup("cmb2");
            cmb2.value = "";
            var cmb3 = app.lookup("cmb3");
            cmb3.value = "";
            var cmb4 = app.lookup("cmb4");
            cmb4.value = "";

            util.Control.redraw(app, ["cmb2", "cmb3", "cmb4"]);
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
	var cmb2 = e.control;
	
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb2.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {"SGG_CD": rowDatas[i]["SGG_CD"], "SGG_NM": rowDatas[i]["SGG_NM"]};
                //console.log("newRowData", newRowData);
                dsOrgRegionSgg.pushRowData(newRowData);
                dsOrgRegionSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
    var cmb3 = app.lookup("cmb3");
    cmb3.value = "";
    var cmb4 = app.lookup("cmb4");
    cmb4.value = "";
    
    var dsOrganization = app.lookup("dsOrganization");
    dsOrganization.clearFilter();
    if (cmb2.value != null && cmb2.value != "") {
    	dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb2.value + "'");
    }
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
    util.Control.redraw(app, ["cmb3"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
	var cmb3 = e.control;
	
    var cmb4 = app.lookup("cmb4");
    cmb4.value = "";
    
    var cmb2 = app.lookup("cmb2");
    
    var dsOrganization = app.lookup("dsOrganization");
    dsOrganization.clearFilter();
    if (cmb3.value != null && cmb3.value != "") {
    	dsOrganization.setFilter("RGN_CD == '" + cmb3.value + "'");
    } else if (cmb2.value != null && cmb2.value != "") {
    	dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb2.value + "'");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
	var cmb4 = e.control;
	
    // 기관을 선택할 때 해당 부서 목록을 가져온다.
    var dmOrgCode = app.lookup("dmOrg");
    dmOrgCode.setValue("orgCode", cmb4.value);
    
    var dsOrgDept = app.lookup("dsOrgDept");
            
    dsOrgDept.clearData();
    
    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
        if (pbSuccess) {
	        var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
	        var newRowData = {
	            "INST_CD": cmb4.value,
	            "DEPT_CD": "0",
	            "DEPT_NM": "- 해당 사항 없음 -"
	        };
	        insertRow.setRowData(newRowData);
            
            var cmb5 = app.lookup("cmb5");
            cmb5.value = "";
        }
    });
}

/*
 * "등록" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
	var btnSave2 = e.control;
	
	var dsWorkerUnitSystem = app.lookup("dsWorkerUnitSystem");
	
	var cmb1 = app.lookup("cmb1");
	var cmb2 = app.lookup("cmb2");
	var cmb3 = app.lookup("cmb3");
	var cmb4 = app.lookup("cmb4");
	var cmb5 = app.lookup("cmb5");
	
	var rowData = {
		"UNT_TASKWK_SE_NM" : cmb1.value == "" ? "" : cmb1.text,
		"OGDP_INST_NM" : cmb4.value == "" ? "" : cmb4.text,
		"OGDP_DEPT_NM" : cmb5.value == "" ? "" : cmb5.text,
		"UNT_TASKWK_SE_CD" : cmb1.value,
		"OGDP_INST_NO" : cmb4.value,
		"OGDP_DEPT_CD" : cmb5.value
	};
	
    if (rowData["UNT_TASKWK_SE_CD"] == null || rowData["UNT_TASKWK_SE_CD"] == "") {
        util.Msg.alert(app, "단위 시스템을 선택해주시기 바랍니다.");
        return;
    }
    
    if (rowData["OGDP_INST_NO"] == null || rowData["OGDP_INST_NO"] == "") {
        util.Msg.alert(app, "소속 기관을 선택해주시기 바랍니다.");
        return;
    }
    
    if (rowData["OGDP_DEPT_CD"] == null || rowData["OGDP_DEPT_CD"] == "") {
        util.Msg.alert(app, "소속 부서를 선택해주시기 바랍니다.");
        return;
    }
    
	var row = dsWorkerUnitSystem.findFirstRow("UNT_TASKWK_SE_CD == '" + rowData["UNT_TASKWK_SE_CD"] + "'");
	
	if (row != null) {
		util.Msg.alert(app, "이미 추가되어 있습니다.");
		return;
	}
	
	dsWorkerUnitSystem.addRowData(rowData);
	
	dsWorkerUnitSystem.commit();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
	var btnClose = e.control;
	
	app.close();
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
	var btnDelete = e.control;
	
	var dsWorkerUnitSystem = app.lookup("dsWorkerUnitSystem");
	
	var grd1 = app.lookup("grd1");
	var selectedRowIndex = grd1.getSelectedRowIndex();
	//alert(selectedRowIndex);
	
	if (selectedRowIndex > -1) {
		dsWorkerUnitSystem.deleteRow(selectedRowIndex);
		dsWorkerUnitSystem.commit();
	}
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;
	
	var dsWorkerUnitSystem = app.lookup("dsWorkerUnitSystem");
	var arr = new Array();
	for (var i=0; i < dsWorkerUnitSystem.getRowCount(); i++) {
		var rowData = dsWorkerUnitSystem.getRowData(i);
		var str = rowData["UNT_TASKWK_SE_NM"] + "|" + rowData["OGDP_INST_NM"] + "|" + rowData["OGDP_DEPT_NM"] + "|" 
				+ rowData["UNT_TASKWK_SE_CD"] + "|" + rowData["OGDP_INST_NO"] + "|" + rowData["OGDP_DEPT_CD"] + "|" 
                + rowData["JBPS_NM"] + "|" + rowData["ISTDR_YN"] + "|" + rowData["JNCMP_YMD"] + "|" + rowData["RETIRE_YMD"];
		arr.push(str);
	}
	
	app.getHost().returnValue = arr.join("&");
	
	app.close();
}
