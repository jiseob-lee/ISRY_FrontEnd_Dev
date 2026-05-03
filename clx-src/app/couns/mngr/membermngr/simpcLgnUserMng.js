/************************************************
 * @파일명 : simpcLgnUserMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 19. 오후 3:58:54
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  -[2022. 6. 8, Kim MyeongHee] 디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msMenuHeight = "auto"; // 플로팅 메뉴의 height
var msMenuWidth = 150; // 플로팅 메뉴의 width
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
	
	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//			
//		}
//	});
	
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


/**
 * 플로팅 시킬 메뉴를 생성합니다.
 */
function createCtxMenu() {
    
    var vcCtxMenu = new cpr.controls.Menu("ctxMenu");
    
    vcCtxMenu.addItem(new cpr.controls.TreeItem("채팅", "1"));
    vcCtxMenu.addItem(new cpr.controls.TreeItem("비밀상담실", "2"));
    vcCtxMenu.addItem(new cpr.controls.TreeItem("이음-e", "3"));
    
    vcCtxMenu.addEventListener("item-click", function( /**@type cpr.events.CItemEvent */ e) {
        var itemValue = e.item.value;
        var vcGrd = app.lookup("grdList");
        var vnSeltRowIdx = vcGrd.getSelectedRow();
        
        if (itemValue == "1") { //채팅
            // TODO 다이얼로그를 오픈합니다.
            console.log(vnSeltRowIdx.getRowData());
        } else if (itemValue == "2") { // 비밀 상담실
            // TODO 다이얼로그를 오픈합니다.
            console.log(vnSeltRowIdx.getRowData());
        } else if (itemValue == "3") { // 이음-e
            // TODO 다이얼로그를 오픈합니다.
            console.log(vnSeltRowIdx.getRowData());
        }
    });
    
    // blur(포커스 아웃) 이벤트 발생시 플로팅 제거
    vcCtxMenu.addEventListenerOnce("blur", function(e) {
        app.getRootAppInstance().removeFloatingControl(vcCtxMenu);
    });
    
    var voFloatPort = calcFloatPort(vcCtxMenu);
    
    vcCtxMenu.style.css({
        "position": "absolute",
        "top": voFloatPort.top,
        "left": voFloatPort.left,
        "width": msMenuWidth + "px",
        "height": msMenuHeight + "px"
    });
    
    return vcCtxMenu;
}

/**
 * 플로팅 위치 계산
 * @param {cpr.controls.Menu} pcCtxMenu
 */
function calcFloatPort(pcCtxMenu) {
    
    // 플로팅 메뉴가 float되어야 할 위치를 계산
    var voRootContainer = app.getRootAppInstance().getContainer();
    var voViewPort = voRootContainer.getViewPortRect();
    var vcBtnFlt = app.lookup("btnFlt");
    var voOffset = vcBtnFlt.getActualRect();
    var vcCtxMenu = pcCtxMenu;
    
    // 아래에 float시킬지 여부
    var vbIsBottomFloat = true;
    var vbIsLeftFloat = true;
    var voFloatPort = {
        top: "0px",
        left: "0px"
    }
    
    var vnMenuHeight, vnMenuWidth;
    
    if (msMenuHeight == "auto") {
        var itemCnt = vcCtxMenu.getItemCount();
        // 아이템 갯수에 따라 height 적용
        vnMenuHeight = itemCnt * 30;
    } else {
        vnMenuHeight = msMenuHeight;
    }
    
    if (msMenuWidth == "auto") {
        // 보수적인 width로 적용
        vnMenuWidth = 150;
    } else {
        vnMenuWidth = msMenuWidth;
    }
    
    /*
     * 플로팅 시킬 컨트롤의 위치가 화면 하단 또는 좌측에 표시영역이 없을경우
     * 계산하여 위, 오른쪽으로 플로팅합니다.
     */
    
    //플로팅 메뉴가 아래에 위치해야 하는지 여부   
    vbIsBottomFloat = voOffset.top + voOffset.height + vnMenuHeight > voViewPort.height ? (voOffset.top - vnMenuHeight < 0 ? true : false) : true;
    voFloatPort.top = vbIsBottomFloat ? voOffset.top + voOffset.height + "px" : voOffset.top - vnMenuHeight + "px";
    
    //플로팅 메뉴가 왼쪽에 위치해야 하는지 여부
    vbIsLeftFloat = voOffset.left + vnMenuWidth > voViewPort.width ? (voOffset.right - vnMenuWidth < 0 ? true : false) : true;
    voFloatPort.left = vbIsLeftFloat ? voOffset.left + "px" : voOffset.right - vnMenuWidth + "px";
    
    return voFloatPort;
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "내역" 버튼(btnFlt)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnFltClick(e) {
    var btnFlt = e.control;
    
    var vcCtxMenu = createCtxMenu();
    
    /**@type cpr.controls.Container */
    var rootContainer = app.getRootAppInstance().getContainer();
    
    app.getRootAppInstance().floatControl(vcCtxMenu);
    
    vcCtxMenu.focus();
    
}