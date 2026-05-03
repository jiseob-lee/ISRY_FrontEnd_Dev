/************************************************
 * @파일명 : inqLobbyList.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 20. 오전 9:34:35
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-02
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
 * 상세 팝업 호출
 */
function openDetailPopup(psType){
    var idx = util.Grid.getIndex(app, "grdBoardList");
    if(psType=="CREATE"){
        var initValue = {
            type : psType
        }
    }else{
        var initValue = {
            chttNo : util.DataSet.getValue(app, "dsBoardList", idx, "CHTT_LOG_ESNTAL_NO"),
            type : psType
        }            
    }
    util.Dialog.open(app, "app/couns/constt/chttmng/inqLobbyDetailPopup", "채팅로비" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var voInitValue = dialog.returnValue;
        console.log(voInitValue["type"]);
        
        if (voInitValue["type"] == "CRUD"){
            doList("save"); 
        } else {
            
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
    
    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("cmnRegDt").redraw();
    
    doList();
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;

    var value = app.lookup("ipbMemo").value;
    var chkValue = app.lookup("rdb1").value;
//    console.log("입력값::"+value+"//체크박스::"+chkValue);
    
    if(chkValue != null && chkValue != ""){
        if(value.length == 0 && chkValue.length > 0){
            util.Msg.alert(app, "조건을 확인하세요.");
            app.lookup("rdb1").value = ""; 
            return false;
        }
        
    } else {
        if(value.length > 0){
            util.Msg.alert(app, "조건을 확인하세요.");
            app.lookup("ipbMemo").value = ""; 
            return false;
        }
        
    }
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
	util.DataMap.reset(app, "dmSearchParam");
    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("cmnRegDt").redraw();
	doList();
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    openDetailPopup("CREATE");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e){
    var grdBoardList = e.control;
    openDetailPopup("READ");
}
