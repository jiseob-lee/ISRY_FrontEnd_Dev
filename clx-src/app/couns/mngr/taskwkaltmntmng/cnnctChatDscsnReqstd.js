/************************************************
 * @파일명 : cnnctChatDscsnReqstd.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 3. 7. 오후 3:20:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 9,Kim MyeongHee]디자인 수정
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
function openDetailPopup(param){
    
    util.Dialog.open(app, "app/couns/mngr/taskwkaltmntmng/cnnctChatDscsnReqstd_dtl", "잇는채팅 상담신청서", 1050, 760, function(e){
        
        /**@type cpr.controls.Dialog*/
        doList();
    }, param);
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){	
	
    util.DataMap.setValue(app, 'dmSearch', 'BGNG_YMD', moment().format('YYYYMM01'));
    util.DataMap.setValue(app, 'dmSearch', 'END_YMD', moment().format('YYYYMMDD'));
	app.lookup("grpSearch").redraw();
	
//    doList();
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	/*
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
		
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	* */

    // 조회 버튼을 클릭한 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
	util.DataMap.setValue(app, 'dmSearch', 'BGNG_YMD', moment().format('YYYYMM01'));
	util.DataMap.setValue(app, 'dmSearch', 'END_YMD', moment().format('YYYYMMDD'));
	doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
	var comPageIndex = e.control;
	doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var grd1 = e.control;
    
    var voRowData = app.lookup("grd1").getSelectedRow().getRowData();
    var param = {
        
        selectedRowData : voRowData
    }
    openDetailPopup(param);

}
