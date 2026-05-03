/************************************************
 * OrganizationManage.js
 * Created at 2021. 11. 26. 오전 11:19:55.
 *
 * @author Song.Young.Il
 * [2022.07.28 Cha.Yoon.Hee 디자인 수정]
 ************************************************/

var util = createCommonUtil();


/**
 * 시도, 시군구 센터조회
 * @param {any} psStatus
 */
function doList(psStatus){
    
    var dmListParam = app.lookup("dmListParam");
    
    if (
        (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
        (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
        (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
    ) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }
    
//    var dmPage = app.lookup("dmPage");
//    dmPage.setValue("pageRowCount", "20");
//    dmPage.setValue("pageNo", "1");
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            // 그리드 타이틀 건수 추가
            var rowCnt = app.lookup("dmPage").getValue("totalCount");
            app.lookup("comGridTitle1").rowCount = rowCnt;
            util.Control.redraw(app, "grpData");
        }
    });    
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var initValue   = app.getHostProperty("initValue");
    var dmListParam = app.lookup("dmListParam");
        
    if(initValue["ENG_CTPV_NM"]           != '') dmListParam.setValue("engCtpvNm", initValue["ENG_CTPV_NM"]);
    if(initValue["RGN_CD"]                != '') dmListParam.setValue("rgnCd"    , initValue["RGN_CD"]);
    
    if (initValue) {
        //console.log("init exists.");
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다.
         */
        //util.Control.redraw(app, paCtlId);
    } else {
        app.lookup("grpFltBtns").visible = false;
    }    
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            var cmb1 = app.lookup("cmb1");
            cmb1.value = "";
            var cmb2 = app.lookup("cmb2");
            
            // 강 매니저님 요청 사항 20220919 수정  by 송매니저
            if (initValue != null && undefined != initValue["LINK_UNT_TASKWK_SE_CD"] && null != initValue["LINK_UNT_TASKWK_SE_CD"]) {
                cmb2.value = initValue["LINK_UNT_TASKWK_SE_CD"];
                cmb2.readOnly = true;
            } else {
                cmb2.value = "";
                cmb2.readOnly = false;
            }
            
            
            if(initValue["ENG_CTPV_NM"] != ''){
               doList();
            }
        }
    });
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
    
    doList();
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
    
    if (sels.length <= 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
//    var dsList = app.lookup("dsOrganization");
//    
//    var row = dsList.getRowData(sels[0]);
//    
//    var dmReturn = app.lookup("dmReturn");
//    dmReturn.build(row);
//    app.getHost().returnValue = dsOrganizationReturn;
    
    var rowDatas = app.lookup("dsOrganizationReturn").getRowDataRanged();
    app.close(rowDatas);
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 RowCheckbox가 체크 되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrdListRowCheck(e){
    var grdList = e.control;
    
//    grdList.clearAllCheck();
//    grdList.setCheckRowIndex(e.rowIndex, true);

    var dsOrganizationReturn = app.lookup("dsOrganizationReturn");
    var rowIndex   = grdList.getSelectedRowIndex();
    var rowData    = grdList.getRow(rowIndex).getRowData();

    dsOrganizationReturn.insertRowData(rowIndex, true, rowData);
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
function onGrdListRowUncheck(e){
    var grdList = e.control;
    
    var dsOrganizationReturn = app.lookup("dsOrganizationReturn");    
    var rowIndex   = grdList.getSelectedRowIndex();
    var rowData    = grdList.getRow(rowIndex).getRowData();
    
    dsOrganizationReturn.realDeleteRow(rowIndex);    
}

/*
 * 그리드에서 header-check 이벤트 발생 시 호출.
 * Grid의 Header Checkbox가 체크 되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrdListHeaderCheck(e){
    var grdList = e.control;
    
    console.log("onGrdListHeaderCheck");
    
//    grdList.checkAllR ow();
    
    var dsOrganizationReturn = app.lookup("dsOrganizationReturn");      
    var grdCheckIdxs = grdList.getCheckRowIndices();
    
    for(var i = 0; i < grdCheckIdxs.length; i++){
        var dsInstNo = "";
        
        var rowData    = grdList.getRow(i).getRowData();
//        dsInstNo = dsOrganizationReturn.getValue(i, "INST_NO");
        
        dsOrganizationReturn.insertRowData(i, true, rowData);
    }
}

/*
 * 그리드에서 header-uncheck 이벤트 발생 시 호출.
 * Grid의 Header Checkbox가 체크 해제되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrdListHeaderUncheck(e){
    var grdList = e.control;
    
    console.log("onGrdListHeaderUncheck");
    
//    grdList.clearAllCheck();
    
    var dsOrganizationReturn = app.lookup("dsOrganizationReturn");      
    var grdCheckIdxs = grdList.getCheckRowIndices();    
    
    for(var i = 0; i < grdCheckIdxs.length; i++){
        var dsInstNo = "";
        
        var rowData    = grdList.getRow(i).getRowData();
//        dsInstNo = dsOrganizationReturn.getValue(i, "INST_NO");
        
        dsOrganizationReturn.realDeleteRow(i)
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;

    var dmListParam = app.lookup("dmListParam");
    
//    dmListParam.setValue("orgType"    , value);
//    dmListParam.setValue("unitSystem" , value);
    dmListParam.setValue("orgName"    , null);
//    dmListParam.setValue("rgnCd"      , value);
//    dmListParam.setValue("engCtpvNm"  , value);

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


