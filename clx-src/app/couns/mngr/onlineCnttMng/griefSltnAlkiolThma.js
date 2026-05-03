/************************************************
 * @파일명 : griefSltnAlkiolThma.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 10. 20. 오후 5:08:08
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
    util.Submit.send(app, "subGriefSltnAlkoolThemaList", function(pbSuccess){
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
 * 데이터 저장
 */
function doSave(){
	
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
	
//    doList();
	util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
}

/*
 * "추가" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 추가버튼
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    
    util.Dialog.open(app, "app/couns/mngr/onlineCnttMng/griefSltnAlkiolThma_dtl", "고민해결백과 주제 등록", 600, 177, function(/* cpr.events.CUIEvent */ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        console.log("eventType ::: " + eventType);
        
        if (eventType != "btnClose") {
            doList("save");
        }
         
    }, {mode:"I"});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    doList("search");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.reset();
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var grd1 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    console.log("onGrd1RowDblclick 111 ::::: " + app.lookup("dsGriefSltnAlkoolThemaList").getValue(oRow, "GRIEF_SLTN_ALKIOL_THMA_SN"));
    
    var initValue = {
        mode:"U"
       , GRIEF_SLTN_ALKIOL_THMA_SN    : app.lookup("dsGriefSltnAlkoolThemaList").getValue(oRow, "GRIEF_SLTN_ALKIOL_THMA_SN")       
       , ATFINO                       : app.lookup("dsGriefSltnAlkoolThemaList").getValue(oRow, "ATFINO")
    }
    
    util.Dialog.open(app, "app/couns/mngr/onlineCnttMng/griefSltnAlkiolThma_dtl", "고민해결백과 주제 등록", 600, 177, function(/* cpr.events.CUIEvent */ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        console.log("eventType ::: " + eventType);
        
        if (eventType != "btnClose") {
            doList("save");
        }
        
    }, initValue);
}
