/************************************************
 * @파일명 : caseOutcInsertPopup.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 6. 30. 오후 5:23:55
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
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;

}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        app.lookup("dmSearch").setValue("CASE_MNG_NO", voInitValue.CASE_MNG_NO);
        app.lookup("dmSearch").setValue("CASE_MNG_ODRNO", voInitValue.CASE_MNG_ODRNO);
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
//        util.Control.redraw(app, paCtlId);
    }
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, 'subOnload', function(pbSuccess) {
        if (pbSuccess) {
            //조회되었습니다.

        }
    });
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}
