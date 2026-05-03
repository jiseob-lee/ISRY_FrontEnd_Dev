/************************************************
 * @파일명 : linkOutsdList.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 7. 6. 오전 9:48:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
 var util = createCommonUtil();
 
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
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search2(e){
    var comBtnSearch1 = e.control;
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}

