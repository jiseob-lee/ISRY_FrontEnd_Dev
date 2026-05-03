/************************************************
 * @파일명 : createBoardCmnCdPop.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 6. 16. 오후 5:58:47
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
 * 목록 데이터 조회 서브미션 호출
 */
function doList() {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                
                // 전체 접고 선택된 행만 펼치기
                app.lookup("grdList").collapseAll();
                app.lookup("grdList").getGridRowGroup(0).expand();
                
            });            
        }
    });
}

/**
 * returnValue를 전달하고 팝업을 닫습니다.
 * @param {Number} pnSeltIdx 선택한 로우 인덱스
 */
function returnClose(pnSeltIdx){
        
    var returnValue = {
        CMMNS_CD_ID : util.DataSet.getValue(app, "dsCmmnsCd", pnSeltIdx, "CMMNS_CD_ID"),
        CMMNS_CD_NM : util.DataSet.getValue(app, "dsCmmnsCd", pnSeltIdx, "CMMNS_CD_NM")
    }
    
    app.close(returnValue);
    
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var initValue = app.getHostProperty("initValue");
    
    var vsCmmsCdId = initValue["CMMNS_CD_ID"];
    var vsCmmsCdNm = initValue["CMMNS_CD_NM"];
    
    util.DataMap.setValue(app, "dmSearchParam", "strCmmsCdId", vsCmmsCdId);
    util.DataMap.setValue(app, "dmSearchParam", "strCmmsCdNm", vsCmmsCdNm);
    
    util.Control.redraw(app, "grpSearch");
    
    doList();
}

/*
 * 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(e) {
    var btnSearch = e.control;
    
    app.lookup("dmPage").setValue("pageNo", 1);
    
    doList();
}


/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    
    doList();
}

/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    
    app.lookup("dmSearchParam").reset();
    
    app.lookup("dmPage").setValue("pageNo", 1);    
    
    doList();
}



/*
 * 그리드에서 rowgroup-click 이벤트 발생 시 호출.
 * Grid의 RowGroup 클릭시 발생하는 이벤트.
 */
function onGrdListRowgroupClick(e) {
    var grdList = e.control;
    var voRowGrp = e.rowgroup;
    
    if (!voRowGrp) return;
    
    var vnStartRowIdx = voRowGrp.startRowIndex;
    
    if(!voRowGrp.expanded){
        app.lookup("grdList").collapseAll();
        voRowGrp.expand();
        util.Grid.selectRow(app, "grdList", vnStartRowIdx);
    }
   
}


/*
 * 그리드에서 rowgroup-dblclick 이벤트 발생 시 호출.
 * Grid의 RowGroup 더블 클릭시 발생하는 이벤트.
 */
function onGrdListRowgroupDblclick(e) {
    var grdList = e.control;
    
    var vnStartRowIdx = e.rowgroup.startRowIndex;
    
    returnClose(vnStartRowIdx);
    
}


/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var vnRowIdx = e.rowIndex;
    
    returnClose(vnRowIdx); 
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    returnClose(vnRowIdx);      
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    app.close();
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpbCodeKeydown(e){
    var ipbCode = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER){
        doList();
    }
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpbCode2Keydown(e){
    var ipbCode2 = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER){
        doList();
    }
}
