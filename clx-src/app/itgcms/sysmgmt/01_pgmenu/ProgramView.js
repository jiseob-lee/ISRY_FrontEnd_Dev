/************************************************
 * ProgramView.js
 * Created at 2021. 11. 3. 오전 9:29:20.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            var cmb1 = app.lookup("cmb1");
            cmb1.value = 0;
            
            //var dmButtonUseYn = app.lookup("dmButtonUseYn");
            //var INQ_BUTTON_USE_YN = dmButtonUseYn.getValue("INQ_BUTTON_USE_YN");
            //var INITL_BUTTON_USE_YN = dmButtonUseYn.getValue("INITL_BUTTON_USE_YN");
            //var REG_BUTTON_USE_YN = dmButtonUseYn.getValue("REG_BUTTON_USE_YN");
            //var MDFCN_BUTTON_USE_YN = dmButtonUseYn.getValue("MDFCN_BUTTON_USE_YN");
            //var DEL_BUTTON_USE_YN = dmButtonUseYn.getValue("DEL_BUTTON_USE_YN");
            //var MNG_BUTTON_USE_YN = dmButtonUseYn.getValue("MNG_BUTTON_USE_YN");
            
            //console.log("INQ_BUTTON_USE_YN", INQ_BUTTON_USE_YN);
            //console.log("INITL_BUTTON_USE_YN", INITL_BUTTON_USE_YN);
            //console.log("REG_BUTTON_USE_YN", REG_BUTTON_USE_YN);
            //console.log("MDFCN_BUTTON_USE_YN", MDFCN_BUTTON_USE_YN);
            //console.log("DEL_BUTTON_USE_YN", DEL_BUTTON_USE_YN);
            //console.log("MNG_BUTTON_USE_YN", MNG_BUTTON_USE_YN);
            
            util.Control.redraw(app, ["grpTitle", "grpSearchBtn"]);
        }
    });
	//app.lookup("subProgramStatus").send();
	//app.lookup("subWorkUnit").send();
	//app.lookup("subListProgram").send();
	
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	//var cmb1 = e.control;
	
	var cmb1 = app.lookup("cmb1");
	
	var grd1 = app.lookup("grdList");
	
	/* 필터하기 */
	grd1.filter("URL_ADDR ^= '/" + cmb1.value + "'");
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
	
	var grd1 = app.lookup("grdList");
	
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
 * "초기화" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;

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


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
    //util.Submit.send(app, "subListProgram");
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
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
    
    app.lookup("dmParam").setValue("search", "");
    app.lookup("ipb4").value = "";
    app.lookup("cmb1").value = "0";
    
    var grd1 = app.lookup("grdList");
    grd1.clearFilter();
    
    //util.Submit.send(app, "subListProgram");
    util.Submit.send(app, "subListProgram", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
    });
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange3(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    
    var cmb1 = app.lookup("cmb1");
    
    var grd1 = app.lookup("grdList");
    
    if (cmb1.value == 0) {
        grd1.clearFilter();
    } else {
        /* 필터하기 */
        grd1.filter("UNT_SYS_SE_CD == '" + cmb1.value + "'");
    }    
}
