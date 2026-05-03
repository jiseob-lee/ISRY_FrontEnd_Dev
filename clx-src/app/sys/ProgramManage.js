/************************************************
 * ProgramManage.js
 * Created at 2021. 11. 2. 오전 10:23:35.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
        
    //util.Submit.send(app, "subProgramStatus");
    //util.Submit.send(app, "subWorkUnit", function(){
		//util.Submit.send(app, "subListProgram");
    //});
   
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, ["grpTitle", "grpSearchBtn", "btn2", "btn3", "btn4"]);
        }
    });
	
	var cmb1 = app.lookup("cmb1");
	cmb1.value = 0;
}

/*
 * "저장" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;
	
	//var dsEndPoints = app.lookup("dsEndPoints");
	//dsEndPoints.commit();

	var cmb1 = app.lookup("cmb1");
	
	var dsEndPoints = app.lookup("dsEndPoints");
	
	cmb1.value = 0;
	dsEndPoints.clearFilter();
	
	
	util.Submit.send(app, "subSaveProgram", function(pbSuccess){
	    if (pbSuccess) {
    	    util.Submit.send(app, "subListProgram", function(){
    	    //app.lookup("subListProgram").send().then(function () {
                alert("저장되었습니다.");
            });
        }
	});	
}



/*
 * "신규" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn4 = e.control;
	 
	var ds = app.lookup("dsEndPoints");
	
	var grd = app.lookup("grd1");
	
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
		"UNT_SYS_SE_CD": "", 
		"PROGRM_NM": "", 
		"OUTSD_PROGRM_YN": "",
		"URL_ADDR": "",
		"PROGRM_USE_SE_CD": "",
		"RM_CN": ""
	};
	
	if (rowCount == 0) {
		ds.addRowData(newRowData);
	} else {
		ds.insertRowData(rowIndex, true, newRowData);
	}
	
}


/*
 * "삭제" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn3 = e.control;
	
	var ds = app.lookup("dsEndPoints");
	
	var grd = app.lookup("grd1");
	
	//var rowCount = ds.getRowCount();
	
	//console.log("rowCount", rowCount);
	
	var rowIndex = grd.getSelectedRowIndex();
	
	//console.log("rowIndex", rowIndex);
	
	if (rowIndex == -1) {
		return;
	}

	ds.deleteRow(rowIndex);
		
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange2(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	//var cmb1 = e.control;
	
	var cmb1 = app.lookup("cmb1");
	
	var grd1 = app.lookup("grd1");
	
	if (cmb1.value == 0) {
		grd1.clearFilter();
	} else {
		/* 필터하기 */
		grd1.filter("UNT_SYS_SE_CD == '" + cmb1.value + "'");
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
    
    util.Submit.send(app, "subListProgram");
    
}


/*
 * "초기화" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    app.lookup("dmParam").setValue("search", "");
    app.lookup("ipb4").value = "";
    app.lookup("cmb1").value = "0";
    
    util.Submit.send(app, "subListProgram");
    
}


/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb4Keydown(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb4 = e.control;
    
    if (e.keyCode == 13) {
        util.Submit.send(app, "subListProgram", function(){
            //util.Control.redraw(app, ["grpTitle"]);
        });
    }
}
