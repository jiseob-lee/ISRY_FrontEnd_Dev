/************************************************
 * @파일명 : oneGridFreeForm.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 1. 5. 오후 3:16:27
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
 * 저장 서브미션 호출
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdList")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

/**
 * 조회 기능 처리
 */
function search(){
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/**
 * 상세화면 데이터 셋팅 
 * @param {String} psSeltKey
 */
function setDtlData(psSeltKey){
    
    var vcEmbDtlAppIns = app.lookup("embDetail").getEmbeddedAppInstance();  
                         
    if(vcEmbDtlAppIns.hasAppMethod("setData")){
        vcEmbDtlAppIns.callAppMethod("setData", psSeltKey);
    }
    
}

/**
 * 상세화면 탭 아이템 선택.
 * @param {Number} pnTabItemId 
 */
function setDtlSelectTabItem(pnTabItemId){
    
    var vcEmbDtlAppIns = app.lookup("embDetail").getEmbeddedAppInstance();  
    
    if(vcEmbDtlAppIns.hasAppMethod("setSelectTabItem")){
        vcEmbDtlAppIns.callAppMethod("setSelectTabItem", 1);
    }
}

/**
 * 상세화면의 선택된 탭 아이템을 반환합니다.
 */
function getDtlSelectTabItem(){
    
    var vcEmbDtlAppIns = app.lookup("embDetail").getEmbeddedAppInstance();  
    
    if(vcEmbDtlAppIns.hasAppMethod("getSelectTabItem")){
        return vcEmbDtlAppIns.callAppMethod("getSelectTabItem");
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// split 기본 접기
	app.lookup("comformsplit1").clickSplitBtn();
	
	/*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
                       
            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });		
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
			
	// 그리드 데이터 변경사항 체크
	if(util.Grid.isModified(app, "grdList", "CRM", search)) return false;
	
	search();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
	
	app.lookup("comformsplit1").clickSplitBtn(true);	
	util.DataMap.reset(app, "dmSearch");
	util.Control.redraw(app, "grpSearch");	
}


/*
 * 그리드에서 before-selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택되기 전에 발생하는 이벤트.
 */
function onGrdListBeforeSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    if(!e.oldSelection[0]) return;
    
    var vsRowState = util.Grid.getRowState(app, "grdList", e.oldSelection[0]);
    
    // 변경되지 않은 상태(1), 행이 신규로 추가된 상태 (2) RowState 참고
    if(vsRowState == 2){
        
        util.Msg.alert(app, "작성중인 개인상담 신청서가 있습니다.");
        e.preventDefault();       
    }    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(/* cpr.events.CSelectionEvent */ e){
                
    // 디테일 화면 데이터 조회를 위한 key값 전달(임시 : column2)
    var vsSeltKey = util.Grid.getCellValue(app, "grdList", "column2");     
         
    setDtlData(vsSeltKey);
}


/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComGridBtnBeforeInsert(/* cpr.events.CUIEvent */ e){
    
    var vaRowStateIndices = util.Grid.getRowStatedIndices(app, "grdList", cpr.data.tabledata.RowState.INSERTED);
    
    // 신규행 존재시 신규행 추가 방지
    if(vaRowStateIndices.length > 0){
        
        util.Msg.alert(app, "작성중인 개인상담 신청서가 있습니다.");
        e.preventDefault();        
    }   

}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(/* cpr.events.CUIEvent */ e){
    
    //TODO 신규행 작성시 신청서 상세에 필요한 파라미터를 전달한다.                  
    setDtlData("insert");
    setDtlSelectTabItem(2); 
}


/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComGridBtnRestore(/* cpr.events.CUIEvent */ e){
        
    var vnDtlSeltTabId = getDtlSelectTabItem();
    
    if(vnDtlSeltTabId == 2){
        setDtlSelectTabItem(1);
    }
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComGridBtnSave(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnGrid
     */
    var comGridBtn = e.control;
    
    alert("TODO 저장 기능 구성")
}


/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    // split 접기/펼치기 동작
    app.lookup("comformsplit1").clickSplitBtn();
   
}

