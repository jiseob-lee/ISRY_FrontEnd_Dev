/************************************************
 * @파일명 : ITGCMS_SC_023_03.js
 * @프로그램명 :  
 * @작성자 : Kim MyeongHee
 * @작성일자: 2022. 5. 2. 오후 12:56:54
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim MyeongHee
 * [2022.8.5. Cha.Yoon.Hee 디자인 수정]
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
    console.log("fewfwe : " + app.lookup("dmSearch").getDatas());
    console.log("222 : " + typeof app.lookup("dmSearch").getValue("RCPTN_TRPR_NM_ENCPT"));
    console.log("222 : " + typeof app.lookup("dmSearch").getValue("RCPTN_MBL_TELNO_ENCPT"));
    console.log("222 : " + typeof app.lookup("dmSearch").getValue("REG_STR_YMD"));
    console.log("222 : " + typeof app.lookup("dmSearch").getValue("REG_END_YMD"));
    console.log("222 : " + typeof app.lookup("dmSearch").getValue("REQ_DATE"));
    console.log("222 : " + typeof app.lookup("dmSearch").getValue("CMMNS_CD_VALUE"));
    console.log("333 : " +  app.lookup("dmSearch").getValue("RCPTN_TRPR_NM_ENCPT") + 'a');
    console.log("333 : " +  app.lookup("dmSearch").getValue("RCPTN_MBL_TELNO_ENCPT") + 'a');
    console.log("333 : " +  app.lookup("dmSearch").getValue("REG_STR_YMD") + 'a');
    console.log("333 : " +  app.lookup("dmSearch").getValue("REG_END_YMD") + 'a');
    console.log("333 : " +  app.lookup("dmSearch").getValue("REQ_DATE") + 'a');
    console.log("333 : " +  app.lookup("dmSearch").getValue("CMMNS_CD_VALUE") + 'a');
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    console.log("fsef : " + JSON.stringify(app.lookup("dsList").getRowDataRanged()));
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


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	var dmSearch = app.lookup("dmSearch");
	dmSearch.setValue("REG_STR_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    dmSearch.setValue("REG_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(){
        
    });
	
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
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear2(e){
    var btnSearch = e.control;
    
    app.lookup("ipb").clear();    
    app.lookup("dmSearch").setValue("REG_STR_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    app.lookup("dmSearch").setValue("REG_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    app.lookup("dti4").clear();
    app.lookup("cmb2").selectItem(0);
    app.lookup("cmntelno1").value = "";
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER){
        doList();
    }
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var grdList = app.lookup("grdList");
    var voRowData = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    var initValue = voRowData;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/RsvtSmsHistoryDetail", "문자 상세 내역" , 640, 500, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        
    }, initValue);    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}
