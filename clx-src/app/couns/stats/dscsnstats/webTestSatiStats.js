/************************************************
 * @파일명 : webTestSatiStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 24. 오전 10:11:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 13. Cha.Yoon.Hee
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

    // 조회 서브미션 호출
    util.Submit.send(app, "subWebTrlInspDgstfnKndList", function(pbSuccess){
        if(pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            var trlInspSn = "";
            
            var dmSearch = app.lookup("dmSearch");
            var dsWebTrlInspKndList = app.lookup("dsWebTrlInspDgstfnKndList");
            var vcGrdWebTrlInspKndList = app.lookup("grdWebTrlInspDgstfnKndList");
            
            vcGrdWebTrlInspKndList.selectRows(0);
            trlInspSn = dsWebTrlInspKndList.getValue(0, "NO");            
            dmSearch.setValue("TRL_INSP_SN", trlInspSn);
            
            console.log(dmSearch.getDatas());
            
            doDetailList();
        }
    });
}

/**
 * 상세 데이터 조회
 */
function doDetailList(){
    
    util.Submit.send(app, "subWebTrlInspDgstfnKndDetail", function(pbSuccess){
        if(pbSuccess) {
            util.Control.redraw(app, "grdWebTrlInspDgstfnKndDetail");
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
	
    var dmSearch = app.lookup("dmSearch");
        
    dmSearch.setValue("START_DT", moment().format("YYYY0101"));
    dmSearch.setValue("END_DT", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch");
    
    doList();
//    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
    var btnSearch = e.control;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.reset();
    dmSearch.setValue("START_DT", moment().format("YYYY0101"));
    dmSearch.setValue("END_DT", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdWebTrlInspListCellClick(e){
    var grdWebTrlInspList = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    var dsWebTrlInspKndList = app.lookup("dsWebTrlInspDgstfnKndList");
    
    var trlInspSn = dsWebTrlInspKndList.getValue(e.rowIndex, "NO");
    dmSearch.setValue("TRL_INSP_SN", trlInspSn);
    
    console.log(dmSearch.getDatas());
    
    doDetailList();
}
