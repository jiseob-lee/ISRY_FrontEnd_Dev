/************************************************
 * DesignGuide.js
 * Created at 2021. 12. 06. 오후 4:14:46.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

/*
 * "일반형" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMdNrmlClick(/* cpr.events.CMouseEvent */ e){
    util.Msg.alert(app, "CRM-M002");	
}


/*
 * "알림형" 버튼(btnMdInpt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMdInptClick(/* cpr.events.CMouseEvent */ e){    
	 util.Msg.confirm(app, "CRM-M002");    
}


/*
 * "알림형(주의)" 버튼(btnMdWrn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMdWrnClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnMdWrn = e.control;	
}

/*
 * "알림" 버튼(btnNtInf)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnNtInfClick(/* cpr.events.CMouseEvent */ e){
    util.Msg.notify(app, "INF-M005", null, "INFO");
	
}


/*
 * "성공" 버튼(btnNtScc)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnNtSccClick(/* cpr.events.CMouseEvent */ e){
	util.Msg.notify(app, "INF-M005", null, "SUCCESS");
}


/*
 * "주의" 버튼(btnNtWrn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnNtWrnClick(/* cpr.events.CMouseEvent */ e){
	util.Msg.notify(app, "INF-M005", null, "WARNING");
}


/*
 * "위험" 버튼(btnNtDngr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnNtDngrClick(/* cpr.events.CMouseEvent */ e){
	util.Msg.notify(app, "INF-M005", null, "DANGER");
}


/*
 * "새창으로 열기" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn6 = e.control;
    
     util.Dialog.windowOpen(app, "app/exam/guide/design/DesignGuide", null, null, null, null, null, null, false);
     
}

/*
 * "템플릿 가이드 바로가기" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(e){
    var button = e.control;
    
    util.openMainMenu(app, "app/exam/guide/template/ui/templatesGuide");
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchInputSearch(e){
    var searchInput = e.control;
    alert("test");
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchInputSearch2(e){
    var searchInput = e.control;
    alert("test");
}

/*
 * "File Upload" 아웃풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOutputClick(e){
    var output = e.control;
    
    app.lookup("fud1").enabled = false;
}
