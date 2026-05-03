/************************************************
 * @파일명 : ExcelDownload.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 1. 오전 12:36:06
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 수정: Kim.MyeongHee 2022-08-01 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
    
    util.Dialog.open(app, "appId", "appTitle", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            
        }
        
    }, initValue);
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("IS_PERSONAL_INFO", "");
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGridInsert( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type udc.com.comBtnGrid
     */
    var comBtnGrid = e.control;
    
    var ds = app.lookup("dsList");
    
    var grd = app.lookup("grdList");
    
    var rowCount = ds.getRowCount();
    
    //ds.addRow();
    var rowIndex = grd.getSelectedRowIndex();
    
    //if (rowCount > 0 && rowIndex == -1) {
    //return;
    //}
    
    //var menuLvl = 1;
    
    //if (rowCount > 0) {
    //var selectedRow = grd.getSelectedRow();
    //menuLvl = selectedRow.getValue("menuLvl");
    //}
    
    var newRowData = {
        "EXPORT_TITLE": "",
        "MENU_URL": "",
        "IS_PERSONAL_INFO": "",
        "MENU_NM": "",
        "ROOT_MENU_NM": ""
    };
    
    if (rowCount == 0 || rowIndex == -1) {
        //ds.addRowData(newRowData);
    } else {
        //ds.insertRowData(rowIndex, true, newRowData);
    }
    
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb4Blur( /* cpr.events.CFocusEvent */ e) {
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb4 = e.control;
    return;
    var ds = app.lookup("dsList");
    var grd = app.lookup("grdList");
    var rowIndex = grd.getSelectedRowIndex();
    
    var dmMenuUrl = app.lookup("dmMenuUrl");
    dmMenuUrl.setValue("menuUrl", grd.getSelectedRow().getValue("MENU_URL"));
    
    util.Submit.send(app, "subMenuNm", function(pbSuccess) {
        if (pbSuccess) {

            /** @type cpr.data.DataSet */
            var dsMenuUrl = app.lookup("dsMenuUrl");
            
            if (dsMenuUrl != null && dsMenuUrl.getRowCount() == 1) {

                var menu = dsMenuUrl.getRowData(0);
                grd.getSelectedRow().setValue("MENU_NO", menu["MENU_NO"]);
                grd.getSelectedRow().setValue("MENU_NM", menu["MENU_NM"]);
                grd.getSelectedRow().setValue("ROOT_MENU_NM", menu["ROOT_MENU_NM"]);
            
            } else if (dsMenuUrl != null && dsMenuUrl.getRowCount() > 1) {

                var menus = dsMenuUrl.getRowDataRanged();
                
                util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/SelectMenuNm", "메뉴명 선택", 640, 360, function(e) {
                    
                    //app.setHostProperty("returnValue", "");
                    //app.close();
                    
                    var dialog = e.control;
                    
                    if (dialog.returnValue != null && dialog.returnValue != "") {
                        
                        var tmpArr = dialog.returnValue.split("|");
                        
                        grd.getSelectedRow().setValue("MENU_NO", tmpArr[0]);
                        grd.getSelectedRow().setValue("MENU_NM", tmpArr[1]);
                        grd.getSelectedRow().setValue("ROOT_MENU_NM", tmpArr[2]);
                    }
                    
                }, {"menus" : menus});
            }
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGridSave( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type udc.com.comBtnGrid
     */
    var comBtnGrid = e.control;
    
    var ds = app.lookup("dsList");
    
    for (var i = 0; i < ds.getRowCount(); i++) {
        var rowData = ds.getRowData(i);
        if (rowData["EXPORT_TITLE"] == null || rowData["EXPORT_TITLE"].trim() == "") {
            util.Msg.alert(app, "엑셀 파일명을 입력해주시기 바랍니다.");
            return;
        }
        if (rowData["MENU_URL"] == null || rowData["MENU_URL"].trim() == "") {
            util.Msg.alert(app, "메뉴 URL을 입력해주시기 바랍니다.");
            return;
        }
        if (rowData["IS_PERSONAL_INFO"] == null || rowData["IS_PERSONAL_INFO"].trim() == "") {
            util.Msg.alert(app, "개인정보 여부를 선택해주시기 바랍니다.");
            return;
        }
        if (rowData["MENU_NM"] == null || rowData["MENU_NM"].trim() == "") {
            util.Msg.alert(app, "메뉴명을 확인해주시기 바랍니다.");
            return;
        }
        if (rowData["ROOT_MENU_NM"] == null || rowData["ROOT_MENU_NM"].trim() == "") {
            util.Msg.alert(app, "루트 메뉴명을 확인해주시기 바랍니다.");
            return;
        }
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.");
        }
    });
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("EXPORT_TITLE", "");
    dmSearch.setValue("MENU_URL", "");
    dmSearch.setValue("IS_PERSONAL_INFO", "");
    dmSearch.setValue("MENU_NM", "");
    dmSearch.setValue("ROOT_MENU_NM", "");
    
    util.Control.redraw(app, ["grpSearchContents"]);
    
    var dsList = app.lookup("dsList");
    dsList.clearFilter();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
    var filterStr = "";
    
    var dmSearch = app.lookup("dmSearch");
    if (dmSearch.getValue("EXPORT_TITLE") != null && dmSearch.getValue("EXPORT_TITLE") != "") {
        filterStr = "EXPORT_TITLE *= '" + dmSearch.getValue("EXPORT_TITLE") + "'";
    }
    if (dmSearch.getValue("MENU_URL") != null && dmSearch.getValue("MENU_URL") != "") {
        if (filterStr == "") {
            filterStr = "MENU_URL *= '" + dmSearch.getValue("MENU_URL") + "'";
        } else {
            filterStr += " and MENU_URL *= '" + dmSearch.getValue("MENU_URL") + "'";
        }
    }
    if (dmSearch.getValue("IS_PERSONAL_INFO") != null && dmSearch.getValue("IS_PERSONAL_INFO") != "") {
        if (filterStr == "") {
            filterStr = "IS_PERSONAL_INFO == '" + dmSearch.getValue("IS_PERSONAL_INFO") + "'";
        } else {
            filterStr += " and IS_PERSONAL_INFO == '" + dmSearch.getValue("IS_PERSONAL_INFO") + "'";
        }
    }
    if (dmSearch.getValue("MENU_NM") != null && dmSearch.getValue("MENU_NM") != "") {
        if (filterStr == "") {
            filterStr = "MENU_NM *= '" + dmSearch.getValue("MENU_NM") + "'";
        } else {
            filterStr += " and MENU_NM *= '" + dmSearch.getValue("MENU_NM") + "'";
        }
    }
    if (dmSearch.getValue("ROOT_MENU_NM") != null && dmSearch.getValue("ROOT_MENU_NM") != "") {
        if (filterStr == "") {
            filterStr = "ROOT_MENU_NM *= '" + dmSearch.getValue("ROOT_MENU_NM") + "'";
        } else {
            filterStr += " and ROOT_MENU_NM *= '" + dmSearch.getValue("ROOT_MENU_NM") + "'";
        }
    }

    //console.log("filterStr", filterStr);
    
    var dsList = app.lookup("dsList");
    if (!ValueUtil.isNull(filterStr)) {
        dsList.clearFilter();
        dsList.setFilter(filterStr);
    } else {
        dsList.clearFilter();
    }
    
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGridSave2( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type udc.com.comBtnGrid
     */
    var comBtnGrid = e.control;
    
    var ds = app.lookup("dsList");
    
    for (var i = 0; i < ds.getRowCount(); i++) {
        var rowData = ds.getRowData(i);
        
        //console.log(ds.getRowStateString(i));
        if (ds.getRowStateString(i) == "D") {
            //console.log("EXPORT_TITLE", rowData["EXPORT_TITLE"]);
            continue;
        }
        
        if (rowData["EXPORT_TITLE"] == null || rowData["EXPORT_TITLE"].trim() == "") {
            util.Msg.alert(app, "엑셀 파일명을 입력해주시기 바랍니다.");
            return;
        }
        if (rowData["MENU_URL"] == null || rowData["MENU_URL"].trim() == "") {
            util.Msg.alert(app, "메뉴 URL을 입력해주시기 바랍니다.");
            return;
        }
        if (rowData["IS_PERSONAL_INFO"] == null || rowData["IS_PERSONAL_INFO"].trim() == "") {
            util.Msg.alert(app, "개인정보 여부를 선택해주시기 바랍니다.");
            return;
        }
        if (rowData["MENU_NM"] == null || rowData["MENU_NM"].trim() == "") {
            util.Msg.alert(app, "메뉴명을 확인해주시기 바랍니다.");
            return;
        }
        //if (rowData["ROOT_MENU_NM"] == null || rowData["ROOT_MENU_NM"].trim() == "") {
            //util.Msg.alert(app, "루트 메뉴명을 확인해주시기 바랍니다.");
            //return;
        //}
    }
    
    /*
    var dsList = app.lookup("dsList");
    
    var dataView_1 = new cpr.data.DataView("dv1", dsList);
    dataView_1.parseData({
        //"sortCondition": "A",
        "filterCondition": "getStateString() == 'I' || getStateString() == 'U'"
    });
    
    if (dataView_1 != null && dataView_1.getRowCount() > 0) {
        for (var i=0; i < dataView_1.getRowCount(); i++) {
            var exportTitle = dataView_1.getValue(i, "EXPORT_TITLE");
            var cnt = dsList.getConditionalRowCount("EXPORT_TITLE == '" + exportTitle + "'");
            if (cnt > 1) {
                util.Msg.alert(app, exportTitle + "\n엑셀 파일명이 중복됩니다.");
                return;
            }
        }
    }
    */
    
    util.Grid.setFindRowCondition(app, "grdList", null);
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("EXPORT_TITLE", "");
    dmSearch.setValue("MENU_URL", "");
    dmSearch.setValue("IS_PERSONAL_INFO", "");
    dmSearch.setValue("MENU_NM", "");
    dmSearch.setValue("ROOT_MENU_NM", "");
    
    util.Control.redraw(app, ["grpSearchContents"]);
    
    var dsList = app.lookup("dsList");
    dsList.clearFilter();
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb4ValueChange(e){
	var ipb4 = e.control;
	
    var ds = app.lookup("dsList");
    var grd = app.lookup("grdList");
    var rowIndex = grd.getSelectedRowIndex();
    
    var dmMenuUrl = app.lookup("dmMenuUrl");
    dmMenuUrl.setValue("menuUrl", grd.getSelectedRow().getValue("MENU_URL"));
    
    util.Submit.send(app, "subMenuNm", function(pbSuccess) {
        if (pbSuccess) {

            /** @type cpr.data.DataSet */
            var dsMenuUrl = app.lookup("dsMenuUrl");
            
            if (dsMenuUrl != null && dsMenuUrl.getRowCount() == 1) {

                var menu = dsMenuUrl.getRowData(0);
                grd.getSelectedRow().setValue("MENU_NO", menu["MENU_NO"]);
                grd.getSelectedRow().setValue("MENU_NM", menu["MENU_NM"]);
                grd.getSelectedRow().setValue("ROOT_MENU_NM", menu["ROOT_MENU_NM"]);
            
            } else if (dsMenuUrl != null && dsMenuUrl.getRowCount() > 1) {

                var menus = dsMenuUrl.getRowDataRanged();
                
                util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/SelectMenuNm", "메뉴명 선택", 640, 360, function(e) {
                    
                    //app.setHostProperty("returnValue", "");
                    //app.close();
                    
                    var dialog = e.control;
                    
                    if (dialog.returnValue != null && dialog.returnValue != "") {
                        
                        var tmpArr = dialog.returnValue.split("|");
                        
                        grd.getSelectedRow().setValue("MENU_NO", tmpArr[0]);
                        grd.getSelectedRow().setValue("MENU_NM", tmpArr[1]);
                        grd.getSelectedRow().setValue("ROOT_MENU_NM", tmpArr[2]);
                    }
                    
                }, {"menus" : menus});
            
            } else if (dsMenuUrl == null || dsMenuUrl.getRowCount() == 0) {
            	
                grd.getSelectedRow().setValue("MENU_NO", "0");
                grd.getSelectedRow().setValue("MENU_NM", "메뉴 없음");
                grd.getSelectedRow().setValue("ROOT_MENU_NM", "루트 메뉴 없음");
                
            	/*
                util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/SelectMenuNmParent", "부모창 메뉴명 선택", 640, 390, function(e) {
                    
                    //app.setHostProperty("returnValue", "");
                    //app.close();
                    
                    var dialog = e.control;
                    
                    if (dialog.returnValue != null && dialog.returnValue != "") {
                        
                        var tmpArr = dialog.returnValue.split("|");
                        
                        grd.getSelectedRow().setValue("MENU_NO", tmpArr[0]);
                        grd.getSelectedRow().setValue("MENU_NM", tmpArr[1]);
                        grd.getSelectedRow().setValue("ROOT_MENU_NM", tmpArr[2]);
                    }
                    
                });
                */
            }
        }
    });
    
}

/*
 * "메뉴 없음" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;

    var grd = app.lookup("grdList");
        
    grd.getSelectedRow().setValue("MENU_NO", "0");
    grd.getSelectedRow().setValue("MENU_NM", "메뉴 없음");
    grd.getSelectedRow().setValue("ROOT_MENU_NM", "루트 메뉴 없음");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
}
