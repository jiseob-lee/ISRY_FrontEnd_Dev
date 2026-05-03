/************************************************
 * @파일명 : taskwkReprtsList.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 11. 오후 8:32:09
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
        
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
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

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.DataMap.reset(app, "dmSearch");
    app.lookup("dmSearch").setValue("START_DATE", moment().format("YYYYMMDD"));
    app.lookup("dmSearch").setValue("END_DATE", moment().format("YYYYMMDD"));
    util.Control.redraw(app, "grpSearch");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
        }
    });
    
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    // 그리드 데이터 변경사항 체크
//  if (util.Grid.isModified(app, "grdId", "CRM")) {
//      return false;
//  }
    
    // 조회조건 유효성 체크
//  if(!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
        
    util.DataMap.reset(app, "dmSearch");
    app.lookup("dmSearch").setValue("START_DATE", moment().format("YYYY0101"));
    app.lookup("dmSearch").setValue("END_DATE", moment().format("YYYYMMDD"));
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
    
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/taskwkReprtsInsert", "업무 보고서 등록", 940, 760, function(){
        
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/taskwkReprtsDetail", "업무 보고서 상세", 940, 760, function(){
        
    });
    
    
}