/************************************************
 * @파일명 : mngrMntrgSchdlMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 25. 오후 5:39:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msYear = moment().format("YYYY");
var msMonth = moment().format("MM");
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
/** 
 * @type udc.couns.counsWorkScheduler
 */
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
			app.lookup("counsworkscheduler1").colYearMonth = app.lookup('dti1').value;
			app.lookup("counsworkscheduler1").redraw();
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
	/** 
     * @type udc.couns.counsWorkScheduler
     */	
	 app.lookup("counsworkscheduler1").colYearMonth = app.lookup('dti1').value = moment().format("YYYYMM");	
	 app.lookup("counsworkscheduler1").redraw();
	 doList();	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){		
	util.DataMap.reset(app, "dmSearch");	
	app.lookup('dti1').value = moment().format('YYYYMM');
    util.Control.redraw(app, "grpSearch");
    doList();
    //svn sync ....................
}



/*
 * 사용자 정의 컨트롤에서 day-click 이벤트 발생 시 호출.
 * 날짜버튼 클릭 이벤트(날짜 컨텐츠 우측 상단, 이벤트 데이터 : e.userData)
 */
function onCounsworkscheduler1DayClick(e){
	var counsworkscheduler1 = e.control;
	
}

/*
 * 사용자 정의 컨트롤에서 insert-click 이벤트 발생 시 호출.
 * 등록버튼 클릭 이벤트(날짜 컨텐츠 좌측 상단, 이벤트 데이터 : e.userData)
 */
function onCounsworkscheduler1InsertClick(e){
	var counsworkscheduler1 = e.control;
	
	var param = e.userData;
	
	util.Dialog.open(app, "app/couns/mngr/workaltmntmng/mngrMntrgSchdlMng_reg", "관리자 모니터링 일정 등록", 500, 154,function(/* cpr.events.CUIEvent */ e){
		
		/*
		 * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
		 * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
		 */
		/**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var retValue = dialog.returnValue;
        var eventType = retValue.type;
         
     	if(eventType != 'btnClose') {
     	    doList("save");
     	}
     	
	},param);
	
}

/*
 * 사용자 정의 컨트롤에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭 이벤트(상담사, 상담시간 , 이벤트 데이터 : e.userData)
 */
function onCounsworkscheduler1ItemClick(e){
	var counsworkscheduler1 = e.control;
	
	var param = e.userData;
	
	util.Dialog.open(app, "app/couns/mngr/workaltmntmng/mngrMntrgSchdlMng_dtl", "관리자 모니터링 일정 상세", 500, 154,function(e){
	    
		/*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var retValue = dialog.returnValue;
        var eventType = retValue.type;
         
        if(eventType != 'btnClose') {
            doList("save");
        }
        
	},param);
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
	var dti1 = e.control;
	
	var dateVal = dti1.value;
	dateVal = dateVal.substring(0, 6);
	app.lookup('dmSearch').setValue("CRTR_YM", dateVal);
	app.lookup("counsworkscheduler1").colYearMonth = dateVal;
}
