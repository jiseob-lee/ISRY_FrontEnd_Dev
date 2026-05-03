/************************************************
 * OrganizationManage.js
 * Created at 2021. 11. 26. 오전 11:19:55.
 *
 * @author Song.Young.Il
 * [2022.07.28 Cha.Yoon.Hee 디자인 수정]
 ************************************************/

var util = createCommonUtil();



/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
   // 버튼권한 처리
   //util.Auth.setBtnUseAuth(app, ["btn3"]);
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    var initValue = app.getHostProperty("initValue");
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("LINK_TYPE_SE_CD", initValue["LINK_TYPE_SE_CD"]);
    //var dsOrganization = app.lookup("dsOrganization");
    //console.log("##########");
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            //util.Msg.notify(app, "INF-M001");
            //app.lookup("cmbUserWork").selectItem(0);
            //util.Control.redraw(app, ["grpHeader", "grpAside"]);
            var cmb1 = app.lookup("cmb1");
            cmb1.value = "";
            var cmb2 = app.lookup("cmb2");
            
            // 강 매니저님 요청 사항 20220919 수정  by 송매니저
            if (initValue != null && undefined != initValue["LINK_UNT_TASKWK_SE_CD"] && null != initValue["LINK_UNT_TASKWK_SE_CD"]) {
                cmb2.value = initValue["LINK_UNT_TASKWK_SE_CD"];
                cmb2.readOnly = true;
                dmListParam.setValue("LINK_YN", "Y");
            } else {
                cmb2.value = "";
                cmb2.readOnly = false;
                dmListParam.setValue("LINK_YN", "N");
            }
        }
    });
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        //console.log("init exists.");
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다.
         */
        //util.Control.redraw(app, paCtlId);
    } else {
        app.lookup("grpFltBtns").visible = false;
    }
}


/*
 * "신규" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    var dsOrganization = app.lookup("dsOrganization");
    
    var rowCount = dsOrganization.getRowCount();
    
    var grd1 = app.lookup("grdList");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    //var newRowData = {
        //"INST_CD": Number(dsOrganization.getMax("INST_CD")) + 1, 
        //"INST_NM": "", 
        //"DEL_YN": "N",
        //"UP_INST_CD" : 0
    //};

    //if (rowCount == 0) {
        //dsOrganization.addRowData(newRowData);
    //} else {
        
        //var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
        
        //for (; i < rowCount; i++) {
            //if (ds.getRow(i).getValue("menuLvl") <= menuLvl) {
                //break;
            //}
        //}
        
        //alert("i : " + i);
        
        //dsOrganization.insertRowData(i, i < rowCount ? false : true, newRowData);
        //dsOrganization.insertRowData(rowIndex, true, newRowData);
    //}
    
    //setListOrder();
    
    util.Submit.send(app, "subMaxInstCd", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMaxInstCd = app.lookup("dmMaxInstCd");
            var orgCode = dmMaxInstCd.getValue("MAX_INST_CD");
            
            util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_2", "기관 상세 정보 설정", 940, 760, function(e) {
                
                //app.setHostProperty("returnValue", "");
                //app.close();
                
                var dialog = e.control;
                //alert("1");
                util.Submit.send(app, "subOrganization", function(){});

    
                //var newRowData = {
                    //"INST_CD": Number(dsOrganization.getMax("INST_CD")) + 1, 
                    //"INST_NM": "", 
                    //"DEL_YN": "N",
                    //"UP_INST_CD" : 0
                //};
            
                //if (rowCount == 0) {
                    //dsOrganization.addRowData(newRowData);
                //} else {
                    
                    //var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
                    
                    //for (; i < rowCount; i++) {
                        //if (ds.getRow(i).getValue("menuLvl") <= menuLvl) {
                            //break;
                        //}
                    //}
                    
                    //alert("i : " + i);
                    
                    //dsOrganization.insertRowData(i, i < rowCount ? false : true, newRowData);
                    //dsOrganization.insertRowData(rowIndex, true, newRowData);
                //}
                
                setListOrder();
                
                
                
            }, {"orgCode" : orgCode});
        }
    });
    
}

function setListOrder() {
    var dsOrganization = app.lookup("dsOrganization");
    var rowCount = dsOrganization.getRowCount();
    for (var i=0; i < rowCount; i++) {
        dsOrganization.setValue(i, "SRTNG_SQNCE", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    dsOrganization.commit();
}



/*
 * "저장" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn10 = e.control;
    
    util.Submit.send(app, "subSaveOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 
				//util.Control.redraw(app, ["tre1"]);
				util.Submit.send(app, "subOrganization", function(){});
			 });
        }
    });
    
}


/*
 * "삭제" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    var dsOrganization = app.lookup("dsOrganization");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    dsOrganization.deleteRow(rowIndex);
    dsOrganization.commit();
    
    setListOrder();
}


/*
 * "위로" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn8 = e.control;
    
    var dsOrganization = app.lookup("dsOrganization");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = dsOrganization.getRow(rowIndex);
    
    //console.log(row.getRowData());
    
    var newRowData = row.getRowData();
    
    //var newRowData = {
        //"INST_CD": row.getValue("INST_CD"), 
        //"INST_NM": row.getValue("INST_NM"),
        //"DEL_YN": row.getValue("DEL_YN"),
        //"FRST_RGTR_ID": row.getValue("FRST_RGTR_ID"),
        //"FRST_REG_DT": row.getValue("FRST_REG_DT"),
        //"LAST_MDFR_ID": row.getValue("LAST_MDFR_ID"),
        //"LAST_MDFCN_DT": row.getValue("LAST_MDFCN_DT")
    //};
    
    // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
    dsOrganization.insertRowData(rowIndex - 1, false, newRowData);
    dsOrganization.deleteRow(rowIndex + 1);
    dsOrganization.commit();
    
    grd1.selectRows([rowIndex - 1]);
    
    setListOrder();
}


/*
 * "아래로" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn9 = e.control;

    var dsOrganization = app.lookup("dsOrganization");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = dsOrganization.getRow(rowIndex);
    
    //console.log("rowData", row.getRowData());
    var newRowData = row.getRowData();
    //var newRowData = {
        //"INST_CD": row.getValue("INST_CD"), 
        //"INST_NM": row.getValue("INST_NM"),
        //"DEL_YN": row.getValue("DEL_YN"),
        //"FRST_RGTR_ID": row.getValue("FRST_RGTR_ID"),
        //"FRST_REG_DT": row.getValue("FRST_REG_DT"),
        //"LAST_MDFR_ID": row.getValue("LAST_MDFR_ID"),
        //"LAST_MDFCN_DT": row.getValue("LAST_MDFCN_DT")
    //};
        
    dsOrganization.insertRowData(rowIndex + 1, true, newRowData);
    dsOrganization.deleteRow(rowIndex);
    dsOrganization.commit();
        
    grd1.selectRows([rowIndex + 1]);
    
    setListOrder();
}



/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    var dsOrganization = app.lookup("dsOrganization");
    
    if (e.cellIndex == 2) {
        
        //alert(e.rowIndex);
        
        var orgCode = dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_NO");
        
        util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_3", "기관 상세 조회", 940, 760, function(e) {
            
            //app.setHostProperty("returnValue", "");
            //app.close();
            
            var dialog = e.control;
            //alert("1");
            //util.Submit.send(app, "subOrganization", function(){});
            
        }, {"orgCode" : orgCode});
        
        /*
        var voRootIns = app.getRootAppInstance();
        
        voRootIns.openDialog("app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1", {
            height : 510,
            width : 780
        }, function(dialog){
            
            dialog.ready(function(dialogApp){
                
                // 필요한 경우, 다이얼로그의 앱이 초기화 된 후, 앱 속성을 전달하십시오.
                // 다이얼로그로 전달할 initValue(파라미터);
                dialog.initValue = {  
                    "orgCode" : dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_CD")
                };
            });
            
        }).then(function(returnValue) {
            alert(returnValue);
        });
        */
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
     //var cmb1 = app.lookup("cmb1");  // 기관 유형
    //var cmb2 = app.lookup("cmb2");  // 단위 시스템
    //var filterStr = "";
    //if (cmb1.value != null && cmb1.value != "" && cmb2.value != null && cmb2.value != "") {
        //filterStr = "ORG_TYPE_CODE == " + cmb1.value + " and " + "UNIT_CODE *= '," + cmb2.value + ",'";
    //} else if (cmb1.value != null && cmb1.value != "" && (cmb2.value == null || cmb2.value == "")) {
        //filterStr = "ORG_TYPE_CODE == " + cmb1.value;
    //} else if ((cmb1.value == null || cmb1.value == "") && cmb2.value != null && cmb2.value != "") {
        //filterStr = "UNIT_CODE *= '," + cmb2.value + ",'";
    //}
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.setFilter(filterStr);
    
    var dmListParam = app.lookup("dmListParam");
    
    if (
        (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
        (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
        (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
    ) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageRowCount", "20");
    dmPage.setValue("pageNo", "1");
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            //app.lookup("cmbUserWork").selectItem(0);
            //util.Control.redraw(app, ["grpHeader", "grpAside"]);
            //var cmb1 = app.lookup("cmb1");
            //cmb1.value = "";
            //var cmb2 = app.lookup("cmb2");
            //cmb2.value = "";
            
            // 그리드 타이틀 건수 추가
            var rowCnt = app.lookup("dmPage").getValue("totalCount");
            app.lookup("comGridTitle1").rowCount = rowCnt;
            util.Control.redraw(app, "grpData");
        }
        
        
    });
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
    
      util.Submit.send(app, "subSaveOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 
				//util.Control.redraw(app, ["tre1"]);
				util.Submit.send(app, "subOrganization", function(pbSuccess2) {
					if (pbSuccess2) {
						util.Msg.notify(app, "INF-M005");
					}
				});
			 });
        }
    });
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
    
    var cmb1 = app.lookup("cmb1");
    cmb1.value = "";
    
    var cmb2 = app.lookup("cmb2");
    cmb2.value = "";
    
    var ipb1 = app.lookup("ipb1");
    ipb1.value = "";
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb1Keydown(e){
    var ipb1 = e.control;
    
    if (e.keyCode == 13) {
        
        var dmListParam = app.lookup("dmListParam");
        
        if (
            (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
            (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
            (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
        ) {
            util.Msg.alert(app, "검색 값이 없습니다.");
            return;
        }
        
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.notify(app, "INF-M001");
                //app.lookup("cmbUserWork").selectItem(0);
                //util.Control.redraw(app, ["grpHeader", "grpAside"]);
                //var cmb1 = app.lookup("cmb1");
                //cmb1.value = "";
                //var cmb2 = app.lookup("cmb2");
                //cmb2.value = "";
                
                // 그리드 타이틀 건수 추가
                var rowCnt = app.lookup("dmPage").getValue("totalCount");
                app.lookup("comGridTitle1").rowCount = rowCnt;
                util.Control.redraw(app, "grpData");
            }
            
            
        });
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click2(e){
    var btn8 = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
    var btnSave = e.control;
    
    var grd1 = app.lookup("grdList");
    var sels = grd1.getCheckRowIndices();
    
    if (sels.length != 1) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsList = app.lookup("dsOrganization");
    
    var row = dsList.getRowData(sels[0]);
    
    //var data = row["INST_NO"] + "|" + row["INST_NM"] + "|" + row["UP_INST_NO"] + "|" 
        //+ row["UP_INST_NM"] + "|" + row["INST_TYPE_SE_CD"] + "|" + row["INST_TYPE_NM"];
    
    //app.getHost().returnValue = data;
    
    //console.log("row", row);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(row);
    
    app.getHost().returnValue = dmReturn;
    
    app.close();
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 RowCheckbox가 체크 되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrdListRowCheck(e){
    var grdList = e.control;
    
    grdList.clearAllCheck();
    grdList.setCheckRowIndex(e.rowIndex, true);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    var dmListParam = app.lookup("dmListParam");
    dmListParam.reset();
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");

        }
    });
}
