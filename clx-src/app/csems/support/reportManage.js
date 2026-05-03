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

var City = [100,110,120,130,140,150,160,170,180,190,200,210,220,230,240,250];

var Region = [];

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        //console.log(pbSuccess);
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
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;
    
    search();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    var vnRowData = grdList.getSelectedRow().getRowData();
    
    util.openMainMenu(app, "app/itgcm/cas/itgcm_sc_cas_11", "사례관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData
            });
        }
    });
    

    
}

/*
 * "사례관리 대상자 등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnInsert = e.control;
    
    util.openMainMenu(app, "app/itgcm/cas/itgcm_sc_cas_11", "사례관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb10SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb10 = e.control;
    
    /* 2022-03-21 YOO-CHI-HUN */
    
    // 현재 콤보박스의 값과 위 배열 의 값이 일치 할때 두번째 콤보박스 필터 처리 
    City.forEach(function(cityCode, idx, arr){
    	
    	   // 지역 콤보박스
    	    var cmb25 = app.lookup("cmb25");
           // 지역 리스트
           var dsRegion = app.lookup("dsRegion"); 
           
    	// 1. 현재 콤보박스와 값을 비교한다.
    	if (cmb10.value == cityCode){
    	    
    	    //2. 값이 일치하면 두번째 콤보박스의 현재값 초기화 및 리스트 대분류 필터처리한다.
    	    util.Control.setReadOnly(app, false, "cmb25");
    	    util.Control.reset(app, "cmb25");
            dsRegion.setFilter("GCD == '" + cityCode + "'");    	    
    	    
    	}
    	
    	
    });
    
    
   
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb1 = e.control;
    
        /* 2022-03-21 YOO-CHI-HUN */    
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_005", "자원제공서비스 목록", 1024, 400, function(e){
        
        var dialog = e.control;
       
        var voReturnVal = dialog.returnValue;
        
        console.log(voReturnVal);
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            // util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
            util.Control.setValue(app, "sipb1", voReturnVal["PVSN_RESRCE_NM"]);
            
        }
        
    });
}

/*
 * 버튼(btnDetail2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDetail2Click(e){
    var btnDetail2 = e.control;
    
}

/*
 * 버튼(btnDetail3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDetail3Click(e){
    var btnDetail3 = e.control;
    
}
