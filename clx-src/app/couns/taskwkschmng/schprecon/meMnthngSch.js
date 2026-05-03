/************************************************
 * @파일명 : meMnthngSch.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 4. 8. 오후 4:38:17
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
			app.lookup("counsWorkScheduler1").colYearMonth = app.lookup('dtiCrtrYm').value;
			app.lookup("counsWorkScheduler1").redraw();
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
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    dmSearch.setValue("DEPT_CD", userDeptCd);
    dmSearch.setValue("CRTR_YM", moment().format('YYYYMM'));
	
	util.Control.redraw(app, "grpSearch");
	
	doList();
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
//	
//	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;

	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	app.lookup('dtiCrtrYm').value = moment().format('YYYYMM');
	
	util.Control.redraw(app, "grpSearch");
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiCrtrYmValueChange(e){
	var dtiCrtrYm = e.control;
	
    app.lookup("counsWorkScheduler1").colYearMonth = dtiCrtrYm.value;
    app.lookup("counsWorkScheduler1").redraw();
    
}
