/************************************************
 * @파일명 : ofwkUpcsdClng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 7. 오후 5:25:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var dmSearch = app.lookup("dmSearch");
    
	dmSearch.setValue('BGNG_YMD', moment().format('YYYYMM01'));
	dmSearch.setValue('END_YMD', moment().format('YYYYMMDD'));
	
	util.Control.redraw(app, "grpSearch");
	
	doList();
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	doList();
	
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
	
	var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue('BGNG_YMD', moment().format('YYYYMM01'));
    dmSearch.setValue('END_YMD', moment().format('YYYYMMDD'));
    
    util.Control.redraw(app, "grpSearch");
    
}



/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    var voRowData = app.lookup("grdList").getSelectedRow().getRowData();
    var param = {
     	selectedRowData : voRowData
     }
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/ofwkUpcsdClng_reg", "퇴근 미처리 소명", 540, 440, function(/* cpr.events.CUIEvent */ e){
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        console.log(eventType);
        
        if(eventType != "btnClose") {
            doList();
        }
        
    },param);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
	var comPageIndex = e.control;
	doList();
}
