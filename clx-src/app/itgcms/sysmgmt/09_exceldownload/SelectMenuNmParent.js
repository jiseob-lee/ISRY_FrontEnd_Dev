/************************************************
 * @파일명 : SelectMenuNm.js
 * @프로그램명 :  
 * @작성자 : rg2000
 * @작성일자: 2022. 5. 9. 오후 7:49:43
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

    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        var menus = voInitValue["menus"];
        
        /** @type cpr.data.DataSet */
        var dsMenuUrl = app.lookup("dsMenuUrl");
        
        for (var i=0; i < menus.length; i++) {
        	dsMenuUrl.addRowData(menus[i]);
        }
        
        dsMenuUrl.commit();
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        //util.Control.redraw(app, paCtlId);
    }
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;
	
	/** @type cpr.data.DataSet */
    var dsMenuUrl = app.lookup("dsMenuUrl");
	
	/** @type cpr.controls.Grid */
	var grd1 = app.lookup("grd1");
	
	var rowIndex = grd1.getSelectedRowIndex();
	if (rowIndex == -1) {
		util.Msg.alert(app, "메뉴명을 선택해주시기 바랍니다.");
	} else {
		var data = dsMenuUrl.getRowData(rowIndex);
		app.getHost().returnValue = data["MENU_NO"] + "|" + data["MENU_NM"] + "|" + data["ROOT_MENU_NM"];
		app.close();
	}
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
 * "검색" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var grd = app.lookup("grd1");
    
    util.Submit.send(app, "subMenuNm", function(pbSuccess) {
        if (pbSuccess) {

            /** @type cpr.data.DataSet */
            var dsMenuUrl = app.lookup("dsMenuUrl");
            
            if (dsMenuUrl != null && dsMenuUrl.getRowCount() == 1) {

                var menu = dsMenuUrl.getRowData(0);
                
                dsMenuUrl.addRowData(menu);
                
                dsMenuUrl.commit();
                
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
            
            }
        }
    });
    
}
