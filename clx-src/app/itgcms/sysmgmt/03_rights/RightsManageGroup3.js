/************************************************
 * @파일명 : RightsManageGroup3.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2023. 2. 7. 오전 10:19:44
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

//  //조회 서브미션 호출
//  util.Submit.send(app, "subList", function(pbSuccess){
//      if(pbSuccess) {
//          if(psStatus == "save"){
//              //갱신된 데이터가 조회되었습니다.
//              util.Msg.notify(app, "INF-M005");
//          }else{
//              //조회되었습니다.
//              util.Msg.notify(app, "INF-M001");
//          }
//      }
//  });
}

/**
 * 데이터 저장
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

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
        if(!ValueUtil.isNull(returnValue)){
            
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
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var vcGrid = app.lookup("grd2");
    var dColumn, hColumn, vaHColumns;
    for (var j = 0, jlen = vcGrid.detail.cellCount; j < jlen; j++) {
        dColumn = vcGrid.detail.getColumn(j);
        vaHColumns = vcGrid.header.getColumnByColIndex(dColumn.colIndex, dColumn.colSpan);
        if (vaHColumns) {
            vaHColumns.forEach(function( /* cpr.controls.gridpart.GridColumn */ column) {
                column.sortable = false;
            });
        }
    }
    
    
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
        
    var dmSearchInfo = app.lookup("dmSearch");
    dmSearchInfo.setValue("searchValue", "");
    
//    if (app.lookup("grd2").getRowCount() > 0) {
//        var cmb2 = app.lookup("cmb2");
//        cmb2.value = cmb2.getItem(0).value;
//    }
    
    util.Control.redraw(app, ["grpSearch"]);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    app.lookup('dsMenuList').clearData();
    var dmSearchInfo = app.lookup("dmSearch");
    var searchValue = dmSearchInfo.getValue("searchValue");
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {            
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e){
//    var grd1 = e.control;
//    if (e.rowIndex < 0) return;
    if(app.lookup('dsMenuList').isModified()){
        util.Msg.confirm(app, "변경된 내용이 있습니다. 저장을 취소하시겠습니까? ", null, aaa, null, null, null, 'Y');
    }else{
        aaa();
    }
    
    function aaa(){
        app.lookup('dsMenuList').clearData();
        var dmRightId = app.lookup("dmRightId");
        dmRightId.setValue("rightId", app.lookup('dsList').getRow(e.rowIndex).getValue("AUTHRT_ID"));
        
        util.Submit.send(app, "subUserRights", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.notify(app, "INF-M001");
                //setTimeout(function(){
                    //app.lookup('grd2').collapseAll(false);
                //}, 300);
                
                
            }
        });
    }
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd2CellClick(e, cellIndex, rowIndex){
//    var grd2 = e.control;
    if(!!e) {
        cellIndex = e.cellIndex;
        rowIndex = e.rowIndex;
    }
    var list = app.lookup('dsMenuList');
    var obj = list.getRow(rowIndex);
    if (cellIndex == 0) {
        //선택시 상위메뉴 자동 선택 및 조회,상세,등록,수정,삭제 체크
        var RIGHT_EXISTS = obj.getValue('RIGHT_EXISTS');
        setUpperCheck(obj,RIGHT_EXISTS);
        
        //하위 메뉴를 찾아서 전체 선택을 기본으로 함
        var menu_id = obj.getValue("MENU_NO");
        function downCheck(menu_id, status){
            if(!menu_id) return false;
            var downMenu = list.findAllRow("UP_MENU_ID == " + menu_id);
            if(!downMenu || !downMenu.length) return false;
            for(var j = 0; j < downMenu.length; j++){
                downMenu[j].setValue("RIGHT_EXISTS", status);
                checkAll(downMenu[j], status);
                downCheck(downMenu[j].getValue("MENU_NO"), status);
            }
            return true;
        }
        downCheck(menu_id, RIGHT_EXISTS);
        checkAll(obj, RIGHT_EXISTS);
    }else if(cellIndex >= 7 && cellIndex <= 12){
        if(obj.getValue('RIGHT_VIEW') == 'Y' ||
            obj.getValue('RIGHT_DETAIL') == 'Y' ||
            obj.getValue('RIGHT_CREATE') == 'Y' ||
            obj.getValue('RIGHT_UPDATE') == 'Y' ||
            obj.getValue('RIGHT_DELETE') == 'Y' ||
            obj.getValue('RIGHT_MANAGE') == 'Y'){
            obj.setValue('RIGHT_EXISTS', 'Y');
            setUpperCheck(obj,'Y');
        }else{
            obj.setValue('RIGHT_EXISTS', 'N');
            setUpperCheck(obj,'N');
        }
    }
    
    function setUpperCheck(obj1, status){
        var up_menu_id = obj1.getValue("UP_MENU_ID")-0;
        if(status == 'Y'){
            while(!!up_menu_id && up_menu_id > 0){ 
                var findrow = list.findFirstRow("MENU_NO == " + up_menu_id);
                if(!findrow) break;
                checkAll(findrow, 'Y');
                findrow.setValue("RIGHT_EXISTS", 'Y');
                up_menu_id = findrow.getValue("UP_MENU_ID");
            }
        }else{
            while(!!up_menu_id && up_menu_id > 0){ 
                var findrows = list.findAllRow("UP_MENU_ID == " + up_menu_id + " && (RIGHT_EXISTS == 'Y')");
                if(!findrows || findrows.length == 0){
                    var upMenu = list.findFirstRow("MENU_NO == " + up_menu_id);
                    if(!upMenu) break;
                    checkAll(upMenu, 'N');
                    upMenu.setValue("RIGHT_EXISTS", 'N');
                    up_menu_id = upMenu.getValue("UP_MENU_ID");
                }else{
                    break;
                }
            }
        }
        
    }
    
    function checkAll(obj, status){
        obj.setValue('RIGHT_VIEW',status);
        obj.setValue('RIGHT_DETAIL',status);
        obj.setValue('RIGHT_CREATE',status);
        obj.setValue('RIGHT_UPDATE',status);
        obj.setValue('RIGHT_DELETE',status);
        obj.setValue('RIGHT_MANAGE',status); 
        
    }
    
    return;
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 * 메뉴 전체 선택 체크박스
 */
function onCbx2ValueChange(e){
    var cbx2 = e.control;
    if(cbx2.value == '선택') return;
    var list = app.lookup('dsMenuList');
    for(var idx = 0; idx < list.getRowCount(); idx++){
        list.getRow(idx).setValue("RIGHT_EXISTS", cbx2.value);
        list.getRow(idx).setValue('RIGHT_VIEW', cbx2.value);
        list.getRow(idx).setValue('RIGHT_DETAIL', cbx2.value);
        list.getRow(idx).setValue('RIGHT_CREATE', cbx2.value);
        list.getRow(idx).setValue('RIGHT_UPDATE', cbx2.value);
        list.getRow(idx).setValue('RIGHT_DELETE', cbx2.value);
        list.getRow(idx).setValue('RIGHT_MANAGE', cbx2.value);

    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 * 조회, 상세, 등록, 수정, 삭제 전체 체크박스
 */
function onCbx7ValueChange(e){
    var cbx7 = e.control;
    var list = app.lookup('dsMenuList');
    for(var idx = 0; idx < list.getRowCount(); idx++){
        var obj = list.getRow(idx);
        //if(!!obj.getValue('URL_ADDR')) {
            obj.setValue(cbx7.id.replace('_ALL', ''), cbx7.value);
            if( (obj.getValue('RIGHT_VIEW') ==  obj.getValue('RIGHT_DETAIL')) 
                && (obj.getValue('RIGHT_VIEW') ==  obj.getValue('RIGHT_CREATE')) 
                && (obj.getValue('RIGHT_VIEW') ==  obj.getValue('RIGHT_UPDATE')) 
                && (obj.getValue('RIGHT_VIEW') ==  obj.getValue('RIGHT_DELETE'))
                && (obj.getValue('RIGHT_VIEW') ==  obj.getValue('RIGHT_MANAGE')) ){
                obj.setValue("RIGHT_EXISTS", cbx7.value);
            }
        //}
        
        
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var vsGroupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    //var vsAuthrtSeCd = util.Auth.getUserInfo(app, "AUTHRT_SE_CD");
    
    //console.log("GROUP_AUTHRT_SE_CD", vsGroupAuthrtSeCd);
    //console.log("AUTHRT_SE_CD", vsAuthrtSeCd);

    //if (vsGroupAuthrtSeCd != "100" && vsGroupAuthrtSeCd != "200") {
        //util.Msg.alert(app, "시스템총괄관리자만이 메뉴 템플릿을 수정할 수 있습니다.");
        //return;
    //}
    
    var dsMenuList = app.lookup("dsMenuList");
    var dsMenuStr = app.lookup("dsMenuStr");
    
    dsMenuStr.clear();
    
    for (var i=0; i < dsMenuList.getRowCount(); i++) {
        //console.log('111111');
        var rowData = dsMenuList.getRow(i).getRowData();
        var rowState = dsMenuList.getRowStateString(i);
        
        //if(!!rowData["RIGHT_EXISTS"] && rowData["RIGHT_EXISTS"] == 'Y'){
        if (rowState == "U") {
            //console.log('222222');
            var rowDataStr = {"menuStr" : rowData["MENU_NO"] + "," 
                + (rowData["RIGHT_VIEW"] == "" ? "N" : rowData["RIGHT_VIEW"]) + ","
                + (rowData["RIGHT_DETAIL"] == "" ? "N" : rowData["RIGHT_DETAIL"]) + "," 
                //+ (rowData["RIGHT_INIT"] == "" ? "N" : rowData["RIGHT_INIT"]) + "," 
                + "N,"
                + (rowData["RIGHT_CREATE"] == "" ? "N" : rowData["RIGHT_CREATE"]) + "," 
                + (rowData["RIGHT_UPDATE"] == "" ? "N" : rowData["RIGHT_UPDATE"]) + "," 
                + (rowData["RIGHT_DELETE"] == "" ? "N" : rowData["RIGHT_DELETE"]) + "," 
                + (rowData["RIGHT_MANAGE"] == "" ? "N" : rowData["RIGHT_MANAGE"]) + ","
                + (rowData["RIGHT_EXISTS"] == "" ? "N" : rowData["RIGHT_EXISTS"])};
            //console.log(rowDataStr);
            dsMenuStr.addRowData(rowDataStr);
        }
        
    }
    
    util.Submit.send(app, "subSaveGroupDetailAuths", function(pbSuccess) {
    //app.lookup("subSaveGroupDetailAuths").send().then(function() {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
                util.Submit.send(app, "subUserRights", function(pbSuccess) {
                    if (pbSuccess) {
                        util.Msg.notify(app, "INF-M001");
                        setTimeout(function(){
                            app.lookup('grd2').collapseAll(false);
                        }, 300);
                        
                    }
                });
            });
        }
    });
}

/*
 * "전체열기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    var grdList = app.lookup("grd2");
    
    grdList.expandAll();
}

/*
 * "전체닫기" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    var grdList = app.lookup("grd2");
    grdList.collapseAll(true);
}
