/************************************************
 * @파일명 : counsLoginMng.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 14. 오후 2:26:02
 * @수정로그 : 
 * [일자, 수정자] 내용 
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