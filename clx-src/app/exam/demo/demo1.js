/************************************************
 * @파일명 : cysns029.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2021. 11. 29. 오후 5:23:50
 * @수정로그 : 
 * [2021. 12. 07, You Minsang] 샘플 화면으로 변경 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//=================================================================================	


//=================================================================================
// [Control Event Function]
//=================================================================================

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
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtn_searchSearch(/* cpr.events.CUIEvent */ e){
        
    // 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
}



/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    var columnName = e.columnName;
    var cellIndex = e.cellIndex;
    var rowIndex = e.rowIndex;
  
}

/*
 * 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    util.Dialog.open(app, "app/exam/demo/pDemo1", "친한자스마트폰부모교육 및 연수 상세정보", 940, 760, function(){
    });
}


/*
 * "보고서" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    util.Dialog.open(app, "app/exam/demo/pDemo1-2", "친한자스마트폰부모교육 및 연수 보고서 목록", 940, 760, function(){
    });
}


/*
 * "연수신청" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    util.Dialog.open(app, "app/exam/demo/pDemo2", "친한자스마트폰부모교육 및 연수 보고서 목록", 940, 760, function(){
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    util.Dialog.open(app, "app/exam/demo/pDemo1", "친한자스마트폰부모교육 및 연수 상세정보", 940, 760, function(){
    });
}
