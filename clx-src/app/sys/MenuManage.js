/************************************************
 * MenuManage.js
 * Created at 2021. 11. 2. 오전 10:48:38.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();


/**
 * 메시지 목록데이터를 조회한다.
 * @param {String} psStatus 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    util.Submit.send(app, "subMenu", function(pbSuccess){
        if (pbSuccess) {
            
            if(psStatus == "save"){
                util.Msg.notify(app, "INF-M005");
            } else {
                util.Msg.notify(app, "INF-M001");
            }
            
            //util.Control.redraw(app, ["grpSearch"]);
            util.Control.redraw(app, ["grpSearchBtn"]);
        }
    });
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
		
	doList();
	
}


/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd2SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd2 = e.control;
	
	var selectedRow = grd2.getSelectedRow();
	
	var grdValue = selectedRow.getValue("MENU_NO");
	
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

	var grd2 = app.lookup("grd2");
	
	if (cmb2.value == 0) {
		grd2.clearFilter();
	} else {
		grd2.filter("TOP_MENU_ID == '" + cmb2.value + "' or MENU_NO == '" + cmb2.value + "'");
	}	
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd2CellClick(/* cpr.events.CGridMouseEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd2 = e.control;
	
	if (e.cellIndex == 11) {
		if (grd2.getCellValue(grd2.getSelectedRowIndex(), e.cellIndex) == "Y") {
			grd2.setCellValue(grd2.getSelectedRowIndex(), e.cellIndex, "N");
		} else {
			grd2.setCellValue(grd2.getSelectedRowIndex(), e.cellIndex, "Y");
		}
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
