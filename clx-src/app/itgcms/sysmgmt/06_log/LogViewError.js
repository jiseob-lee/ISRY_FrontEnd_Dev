/************************************************
 * @파일명 : LogViewError.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 23. 오후 4:50:53
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.2. Cha.Yoon.Hee 디자인 수정]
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
	
	dmSearch.setValue("SESSION_TERMINATED", "N");
	
    /* 로그시간 셋팅*/
    util.DataMap.setValue(app, "dmSearch", "START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "END_DATE",   DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
	util.Control.redraw(app, ["grpSearchContents"]);
	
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
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            //var dmPage = app.lookup("dmPage");
            //console.log("totalCount", dmPage.getValue("totalCount"));
            //console.log("pageRowCount", dmPage.getValue("pageRowCount"));
            //console.log("pageNo", dmPage.getValue("pageNo"));
        }
    });
    
}

/*
 * 버튼(btnDetail)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDetailClick(e){
    var btnDetail = e.control;
    
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
    var btnSearch = e.control;
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess){
            
        }
    });
    
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2(e){
    var btnReset = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    
    util.Control.redraw(app, ["grpSearchContents"]);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("SESSION_TERMINATED", "N");
    
    /* 로그시간 셋팅*/
//    util.DataMap.setValue(app, "dmSearch", "START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
//    util.DataMap.setValue(app, "dmSearch", "END_DATE",   DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    util.Control.redraw(app, ["grpSearchContents"]);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick2(e){
    //var grdList = e.control;
    
    var grdList = app.lookup("grdList");
    var initValue = { "data" : grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData() };
    
    //console.log("initValue", initValue);
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/06_log/LogViewErrorDetail", "에러 로그 상세" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
        if (!ValueUtil.isNull(returnValue)) {
            
        }
               
    }, initValue);
}
