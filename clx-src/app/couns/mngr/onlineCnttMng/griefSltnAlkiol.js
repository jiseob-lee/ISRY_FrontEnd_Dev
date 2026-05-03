/************************************************
 * @파일명 : griefSltnAlkiol.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 10. 20. 오후 5:30:40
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

//	var dmSearch = app.lookup("dmSearch");    
//    dmSearch.setValue("GRIEF_SLTN_ALKIOL_THMA_SN", app.lookup("cmb1").value);         // 고민주제        
//    console.log("GRIEF_SLTN_ALKIOL_THMA_SN:::::::::::::::" + app.lookup("cmb1").value);
    
    //조회 서브미션 호출
    util.Submit.send(app, "subGriefSltnAlkoolList", function(pbSuccess){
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
	
    // 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
//            doList();
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
	
	
}

/*
 * "추가" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 추가버튼
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    
    util.Dialog.open(app, "app/couns/mngr/onlineCnttMng/griefSltnAlkiol_dtl", "고민해결백과 등록", 700, 615, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        console.log(returnValue.type);
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(returnValue.type == "close"){
            
        } else {
            
            doList("save");
            
        }
        
    }, {mode:"I"});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 * 조회버튼
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    doList("search");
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
    
    var initValue = {
        mode:"U"
       , GRIEF_SLTN_ALKIOL_SN         : app.lookup("dsGriefSltnAlkoolList").getValue(oRow, "GRIEF_SLTN_ALKIOL_SN")
       , GRIEF_SLTN_ALKIOL_THMA_SN    : app.lookup("dsGriefSltnAlkoolList").getValue(oRow, "GRIEF_SLTN_ALKIOL_THMA_SN")       
       , ATFINO                       : app.lookup("dsGriefSltnAlkoolList").getValue(oRow, "ATFINO")
    }
    
    console.log("GRIEF_SLTN_ALKIOL_SN 000 ::::: " + initValue["GRIEF_SLTN_ALKIOL_SN"]);
    
    util.Dialog.open(app, "app/couns/mngr/onlineCnttMng/griefSltnAlkiol_dtl", "고민해결백과 상세", 700, 615, function(/*cpr.events.CUIEvent*/ e){
        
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
        if(returnValue.type == "close"){
            
        } else {
            
            doList("save");
            
        }
        
    }, initValue);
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
