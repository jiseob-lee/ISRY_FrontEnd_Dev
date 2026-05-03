/************************************************
 * @파일명 : consttActDetail.js
 * @프로그램명 :  
 * @작성자 : Kim.Hai.Ryong
 * @작성일자: 2023. 5. 10. 오전 10:52:40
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

	//조회 서브미션 호출
	util.Submit.send(app, "actList", function(pbSuccess){
		if(pbSuccess) {
			//조회되었습니다.
            util.Msg.notify(app, "INF-M001");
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
	
   app.lookup("dmSearch").setValue("startDate", moment().format("YYYYMMDD"));
   app.lookup("dmSearch").setValue("endDate", moment().format("YYYYMMDD"));
   app.lookup("cmnDaterangePicker2").redraw();
    
   doList();
	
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
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("startDate", moment().format("YYYYMMDD"));
    dmSearch.setValue("endDate", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e){
    var grd1 = e.control;
    
    var sUserId = util.DataSet.getValue(app, "consttActList", e.rowIndex, "ID"); // 상담사 아이디
    var dmSearch = app.lookup("dmSearch");
    
    var AST = util.DataSet.getValue(app, "consttActList", e.rowIndex, "AST"); // 배정일
    AST = AST.substr(0,10);
    AST = AST.replace(/-/gi, '');

    console.log(AST);
    
    dmSearch.setValue("AST", AST); // 배정일
    dmSearch.setValue("sUserId", sUserId); // 상담자 아이디
    
    //조회 서브미션 호출
    util.Submit.send(app, "actDetail", function(pbSuccess){
        if(pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
        }
    });
    
}
