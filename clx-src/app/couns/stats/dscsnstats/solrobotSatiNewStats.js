/************************************************
 * @파일명 : solrobotSatiOldStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 24. 오전 11:12:17
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 10. Cha.Yoon.Hee 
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
    
    dmSearch.setValue("STDT", app.lookup("cmnDaterangePickerConDate").startDate);
    dmSearch.setValue("EDDT", app.lookup("cmnDaterangePickerConDate").endDate);
                  
    console.log("0000:::::::::::::::" + dmSearch.getValue("TABINDEX"));
    console.log("1111:::::::::::::::" + dmSearch.getValue("STDT"));
    console.log("2222:::::::::::::::" + dmSearch.getValue("EDDT"));
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subSlrbyDgstfnStatsNewList", function(pbSuccess){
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
	
//	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//			
//		}
//	});
    
    app.lookup("dmSearch").setValue("STDT", moment().format("YYYY0101"));
    app.lookup("dmSearch").setValue("EDDT", moment().format("YYYYMMDD"));
    util.Control.redraw(app, "grpSearch");
    
    doList();
	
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
    
    util.DataMap.reset(app,  "dmSearch");
    util.Control.redraw(app, "grpSearch");
    util.DataSet.clear(app,  "dsSlrbyDgstfnStatsNewList1");
    util.DataSet.clear(app,  "dsSlrbyDgstfnStatsNewList2");
    app.lookup("dmSearch").setValue("STDT", moment().format("YYYY0101"));
    app.lookup("dmSearch").setValue("EDDT", moment().format("YYYYMMDD"));
    util.Control.redraw(app, "grpSearch");

    util.Tab.setSelectedTabItemById(app, "tab1", 1);
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e){
    var grd1 = e.control;
    var tabIdx = util.Tab.getSelectedId(app, "tab1");
    var slrbtCD = util.DataSet.getValue(app, "dsSlrbyDgstfnStatsNewList1", e.rowIndex, "CMMNS_CD_VALUE"); // 솔로봇상담소분류구분코드
    var dmSearch = app.lookup("dmSearch");   

    dmSearch.setValue("STDT", app.lookup("cmnDaterangePickerConDate").startDate);
    dmSearch.setValue("EDDT", app.lookup("cmnDaterangePickerConDate").endDate);
    dmSearch.setValue("SLRBTCD", slrbtCD); // 솔로봇상담소분류구분코드
    dmSearch.setValue("TABINDEX", tabIdx);
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subSlrbyDgstfnStatsNewDetailList", function(pbSuccess){
        if(pbSuccess) {
            util.Control.redraw(app, "grdList"); 
        }
    });
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd2CellClick(e){
    var grd2 = e.control;
    var tabIdx = util.Tab.getSelectedId(app, "tab1");
    var slrbtCD = util.DataSet.getValue(app, "dsSlrbyDgstfnStatsNewList2", e.rowIndex, "CMMNS_CD_VALUE"); // 솔로봇상담소분류구분코드
    var dmSearch = app.lookup("dmSearch");
       
    dmSearch.setValue("STDT", app.lookup("cmnDaterangePickerConDate").startDate);
    dmSearch.setValue("EDDT", app.lookup("cmnDaterangePickerConDate").endDate);
    dmSearch.setValue("SLRBTCD", slrbtCD); // 솔로봇상담소분류구분코드
    dmSearch.setValue("TABINDEX", tabIdx); 
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subSlrbyDgstfnStatsNewDetailList", function(pbSuccess){
        if(pbSuccess) {
            util.Control.redraw(app, "grdList"); 
        }
    });
}
