/************************************************
 * @파일명 : solrobotStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 24. 오전 10:43:16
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

	var dmSearch = app.lookup("dmSearch");   
    if(dmSearch.getValue("TABINDEX") == ""){
        dmSearch.setValue("TABINDEX", "1");    
    }else{        
        dmSearch.setValue("TABINDEX", psStatus);
    }
    
    dmSearch.setValue("START_DT", app.lookup("cmnDaterangePickerConDate").startDate);
    dmSearch.setValue("END_DT", app.lookup("cmnDaterangePickerConDate").endDate);
                  
//    console.log("0000:::::::::::::::" + dmSearch.getValue("TABINDEX"));
//    console.log("1111:::::::::::::::" + dmSearch.getValue("START_DT"));
//    console.log("2222:::::::::::::::" + dmSearch.getValue("END_DT"));
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subSlrbyDscsnStatsList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            util.Tab.setSelectedTabItemById(app, "tab1", psStatus);      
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
	
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
    var btnSearch = e.control;
    
    var oTabIdex = util.Tab.getSelectedId(app, "tab1");
    
    console.log("oTabIdex 999:::::::::::::::" + oTabIdex);

    doList(oTabIdex); // 조회
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){
    var tab1 = e.control;
    
    var oTabIdex = util.Tab.getSelectedId(app, "tab1");

    doList(oTabIdex); // 조회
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
function onGrdListCellClick(e){
    var grdList = e.control;
    
    var vcGrid = app.lookup("grdList");
    
    var voColumn = vcGrid.detail.getColumn(grdList.getSelectedRowIndex());
    
    console.log("이게 뭐지 ::: " + voColumn.control.getBindContext().toString());
}
